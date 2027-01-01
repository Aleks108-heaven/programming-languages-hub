package vulns

import "net/http"

// [show]
func fetchAvatar(url string) (*http.Response, error) {
	return http.Get(url)
}

// [/show]
