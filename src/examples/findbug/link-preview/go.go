package vulns

import (
	"errors"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// [show]
func fetchPreview(link string) (*http.Response, error) {
	u, err := url.Parse(strings.TrimSpace(link))
	if err != nil {
		return nil, err
	}
	if u.Scheme != "https" {
		return nil, errors.New("HTTPS only")
	}
	if !strings.HasSuffix(u.Hostname(), "example.com") { // [bug]
		return nil, errors.New("host not allowed")
	}
	client := &http.Client{Timeout: 5 * time.Second, CheckRedirect: noRedirects}
	return client.Get(u.String())
}

// [/show]

func noRedirects(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
