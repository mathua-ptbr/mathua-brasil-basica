// Minimal Wails v3 desktop wrapper for Mathua Brasil (pt-BR).
package main

import (
	"context"
	"fmt"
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
	"github.com/chuma-beep/mathua/internal/grader"
	"github.com/chuma-beep/mathua/internal/lessons"
	"github.com/chuma-beep/mathua/internal/planning"
	"github.com/chuma-beep/mathua/internal/server"
	"github.com/chuma-beep/mathua/internal/solutions"
	"github.com/chuma-beep/mathua/internal/storage"
	"github.com/wailsapp/wails/v3/pkg/application"
)

func userDataDir() (string, error) {
	base := os.Getenv("APPDATA")
	if base == "" {
		var err error
		base, err = os.UserConfigDir()
		if err != nil {
			return "", err
		}
	}
	dir := filepath.Join(base, "MathuaBrasilBasica")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	return dir, nil
}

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

func main() {
	exe, err := os.Executable()
	if err != nil {
		panic(err)
	}
	if resolved, err := filepath.EvalSymlinks(exe); err == nil {
		exe = resolved
	}
	exeDir := filepath.Dir(exe)
	if err := os.Chdir(exeDir); err != nil {
		panic(err)
	}

	dataDir, err := userDataDir()
	if err != nil {
		panic(err)
	}
	logFile, err := os.OpenFile(filepath.Join(dataDir, "mathua.log"), os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o644)
	if err == nil {
		log.SetOutput(logFile)
		defer logFile.Close()
	}
	log.Printf("starting Mathua Brasil (pt-BR) desktop from %s (data: %s)", exeDir, dataDir)

	conceptsDir := filepath.Join(exeDir, "data", "concepts")
	dag, err := concepts.LoadDir(conceptsDir)
	if err != nil {
		log.Fatalf("load concepts (%s): %v", conceptsDir, err)
	}

	dbPath := os.Getenv("DATABASE_URL")
	if dbPath == "" {
		dbPath = filepath.Join(dataDir, "mathua.db")
	}
	repo, err := storage.NewSQLiteStore(dbPath)
	if err != nil {
		log.Fatalf("storage (%s): %v", dbPath, err)
	}
	auth.SetSecretFile(filepath.Join(filepath.Dir(dbPath), ".jwt_secret"))

	reg := all.Registry()
	ll, err := lessons.Load(filepath.Join(exeDir, "data", "lessons"))
	if err != nil {
		log.Printf("lessons not loaded: %v", err)
	}
	if sol, err := solutions.Load(filepath.Join(exeDir, "data", "lessons", "solutions")); err != nil {
		log.Printf("solution schemas not loaded: %v", err)
	} else {
		reg.SetSolutions(sol)
	}

	planner, err := planning.Load(filepath.Join(exeDir, "data", "courses.json"), dag)
	if err != nil {
		log.Printf("course catalog unavailable: %v", err)
	} else if ds, err := planning.LoadDestinations(filepath.Join(exeDir, "data", "destinations.json")); err != nil {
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
	outDir := filepath.Join(exeDir, "web", "next-app", "out")
	if info, err := os.Stat(outDir); err != nil || !info.IsDir() {
		log.Fatalf("static frontend missing: %s", outDir)
	}
	mux.Handle("/", nextStaticFS(outDir))

	httpSrv := &http.Server{
		Handler:      server.GzipMiddleware(securityHeaders(server.EdgeGuard(mux))),
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		log.Fatalf("listen: %v", err)
	}
	baseURL := "http://" + ln.Addr().String()
	log.Printf("serving at %s", baseURL)

	go func() {
		if err := httpSrv.Serve(ln); err != nil && err != http.ErrServerClosed {
			log.Printf("http server error: %v", err)
		}
	}()

	var shutdownOnce sync.Once
	shutdown := func() {
		shutdownOnce.Do(func() {
			log.Println("shutting down...")
			ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()
			_ = httpSrv.Shutdown(ctx)
			grader.CloseSymPyPool()
			eng.Close()
			_ = repo.Close()
		})
	}
	defer shutdown()

	app := application.New(application.Options{
		Name:        "Mathua Brasil Básica (pt-BR)",
		Description: "Matemática para Ensino Fundamental, Ensino Médio e ENEM",
		OnShutdown:  shutdown,
	})
	app.Window.NewWithOptions(application.WebviewWindowOptions{
		Title:              "Mathua Brasil Básica (pt-BR)",
		Width:              1280,
		Height:             820,
		MinWidth:           800,
		MinHeight:          600,
		URL:                baseURL,
		ZoomControlEnabled: true,
	})
	if err := app.Run(); err != nil {
		log.Printf("wails run error: %v", err)
		fmt.Fprintf(os.Stderr, "wails run error: %v\n", err)
	}
}
