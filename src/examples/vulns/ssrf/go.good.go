package vulns

import (
	"errors"
	"net/http"
	"net/url"
	"time"
)

// [show]
var allowedHosts = map[string]bool{"images.example.com": true}

var client = &http.Client{
	Timeout: 5 * time.Second,
	CheckRedirect: func(*http.Request, []*http.Request) error {
		return http.ErrUseLastResponse // do not follow redirects
	},
}

func fetchAvatar(input string) (*http.Response, error) {
	u, err := url.Parse(input)
	if err != nil {
		return nil, err
	}
	if u.Scheme != "https" || !allowedHosts[u.Hostname()] {
		return nil, errors.New("host not allowed")
	}
	return client.Get(u.String())
}

// [/show]
