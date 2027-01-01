package vulns

import "net/http"

// [show]
func routes(changeEmail http.HandlerFunc) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /email", changeEmail) // the cookie arrives by itself
	return mux
}

// [/show]
