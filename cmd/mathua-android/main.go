// Android c-shared Go server library for Mathua Brasil (pt-BR).
package main

/*
#include <stdlib.h>
*/
import "C"

import (
	"context"
	"log"
	"net"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/chuma-beep/mathua/internal/auth"
	"github.com/chuma-beep/mathua/internal/concepts"
	"github.com/chuma-beep/mathua/internal/engine"
	"github.com/chuma-beep/mathua/internal/generator/all"
	"github.com/chuma-beep/mathua/internal/lessons"
	"github.com/chuma-beep/mathua/internal/planning"
	"github.com/chuma-beep/mathua/internal/server"
	"github.com/chuma-beep/mathua/internal/solutions"
	"github.com/chuma-beep/mathua/internal/storage"
)

var (
	srvMu   sync.Mutex
	httpSrv *http.Server
	engRef  *engine.Engine
	repoRef storage.Repository
	logFile *os.File
	curPort int
)

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("X-XSS-Protection", "0")
		next.ServeHTTP(w, r)
	})
}

func nextStaticFS(root string) http.Handler {
	fs := http.FileServer(http.Dir(root))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cleaned := path.Clean(r.URL.Path)
		if strings.Contains(cleaned, "..") {
			http.NotFound(w, r)
			return
		}
		if r.URL.Path == "/" {
			fs.ServeHTTP(w, r)
			return
		}
		localPath := filepath.Join(root, filepath.FromSlash(cleaned))
		if st, err := os.Stat(localPath); err == nil && !st.IsDir() {
			fs.ServeHTTP(w, r)
			return
		}
		if path.Ext(cleaned) == "" {
			htmlPath := cleaned + ".html"
			if _, err := os.Stat(filepath.Join(root, filepath.FromSlash(htmlPath))); err == nil {
				r.URL.Path = htmlPath
				fs.ServeHTTP(w, r)
				return
			}
		}
		fs.ServeHTTP(w, r)
	})
}

//export StartMathua
func StartMathua(cDataDir, cWebDir, cUserDir, cSympyURL *C.char) C.int {
	srvMu.Lock()
	defer srvMu.Unlock()
	if httpSrv != nil && curPort > 0 {
		return C.int(curPort)
	}

	dataDir := C.GoString(cDataDir)
	webDir := C.GoString(cWebDir)
	userDir := C.GoString(cUserDir)
	sympyURL := C.GoString(cSympyURL)

	_ = os.MkdirAll(userDir, 0o755)
	_ = os.Chdir(userDir)
	_ = os.Setenv("MATHUA_DATA_DIR", dataDir)
	if sympyURL != "" {
		_ = os.Setenv("MATHUA_SYMPY_URL", sympyURL)
	}

	if lf, err := os.OpenFile(filepath.Join(userDir, "mathua.log"), os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o644); err == nil {
		logFile = lf
		log.SetOutput(lf)
	}
	log.Printf("starting Mathua Android (data=%s web=%s user=%s sympy=%s)", dataDir, webDir, userDir, sympyURL)

	conceptsDir := filepath.Join(dataDir, "concepts")
	dag, err := concepts.LoadDir(conceptsDir)
	if err != nil {
		log.Printf("ERROR load concepts (%s): %v", conceptsDir, err)
		return -1
	}

	dbPath := filepath.Join(userDir, "mathua.db")
	repo, err := storage.NewSQLiteStore(dbPath)
	if err != nil {
		log.Printf("ERROR storage (%s): %v", dbPath, err)
		return -2
	}
	auth.SetSecretFile(filepath.Join(userDir, ".jwt_secret"))

	reg := all.Registry()
	ll, err := lessons.Load(filepath.Join(dataDir, "lessons"))
	if err != nil {
		log.Printf("lessons not loaded: %v", err)
	}
	if sol, err := solutions.Load(filepath.Join(dataDir, "lessons", "solutions")); err != nil {
		log.Printf("solution schemas not loaded: %v", err)
	} else {
		reg.SetSolutions(sol)
	}

	planner, err := planning.Load(filepath.Join(dataDir, "courses.json"), dag)
	if err != nil {
		log.Printf("course catalog unavailable: %v", err)
	} else if ds, err := planning.LoadDestinations(filepath.Join(dataDir, "destinations.json")); err != nil {
		log.Printf("destinations unavailable: %v", err)
	} else {
		planner.SetDestinations(ds)
	}

	eng := engine.New(repo, dag, reg, ll, planner)
	authSvc := auth.New(repo)
	if _, err := authSvc.BackfillUsernames(); err != nil {
		log.Printf("username backfill warning: %v", err)
	}

	srv := server.New(eng, repo, authSvc)
	mux := http.NewServeMux()
	srv.Register(mux)
	if info, err := os.Stat(webDir); err != nil || !info.IsDir() {
		log.Printf("ERROR static frontend missing: %s", webDir)
		eng.Close()
		_ = repo.Close()
		return -3
	}
	mux.Handle("/", nextStaticFS(webDir))

	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		log.Printf("ERROR listen: %v", err)
		eng.Close()
		_ = repo.Close()
		return -4
	}
	port := ln.Addr().(*net.TCPAddr).Port

	h := &http.Server{
		Handler:      server.GzipMiddleware(securityHeaders(server.EdgeGuard(mux))),
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}
	httpSrv = h
	engRef = eng
	repoRef = repo
	curPort = port

	log.Printf("serving at http://127.0.0.1:%d", port)
	go func() {
		if err := h.Serve(ln); err != nil && err != http.ErrServerClosed {
			log.Printf("http server error: %v", err)
		}
	}()
	return C.int(port)
}

//export StopMathua
func StopMathua() {
	srvMu.Lock()
	defer srvMu.Unlock()
	if httpSrv != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		_ = httpSrv.Shutdown(ctx)
		cancel()
		httpSrv = nil
	}
	if engRef != nil {
		engRef.Close()
		engRef = nil
	}
	if repoRef != nil {
		_ = repoRef.Close()
		repoRef = nil
	}
	if logFile != nil {
		_ = logFile.Close()
		logFile = nil
	}
	curPort = 0
}

func main() {}
