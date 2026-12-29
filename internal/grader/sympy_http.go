// HTTP client for opt-in external SymPy service (e.g. Android Chaquopy localhost bridge).
package grader

import (
	"bytes"
	"encoding/json"
	"net/http"
	"time"
)

var sympyHTTPClient = &http.Client{Timeout: 5 * time.Second}

func gradeSymPyHTTP(url, expected, answer string) Result {
	payload, err := json.Marshal(sympyRequest{
		ID:       "1",
		Expected: expected,
		Answer:   answer,
	})
	if err != nil {
		return Result{Correct: false, Score: 0, Feedback: "Internal error", Unavailable: true}
	}
	resp, err := sympyHTTPClient.Post(url, "application/json", bytes.NewReader(payload))
	if err != nil {
		return Result{Correct: false, Score: 0, Feedback: "Grading service error", Unavailable: true}
	}
	defer resp.Body.Close()

	var out sympyResponse
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return Result{Correct: false, Score: 0, Feedback: "Grading service response error", Unavailable: true}
	}
	if out.Correct {
		return Result{Correct: true, Score: 1}
	}
	feedback := out.Feedback
	if feedback == "" {
		feedback = "Incorrect"
	}
	return Result{Correct: false, Score: 0, Feedback: feedback}
}
