package vulns

import "net/http"

// [show]
func routes(changeEmail http.HandlerFunc) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /email", changeEmail)
	// refuses requests that a browser sends from another site (Go 1.25 or newer)
	return http.NewCrossOriginProtection().Handler(mux)
}

// [/show]
