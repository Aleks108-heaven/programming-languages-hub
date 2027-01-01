package vulns

import (
	"errors"
	"os"
)

// [show]
func authorization() (string, error) {
	key, ok := os.LookupEnv("API_KEY")
	if !ok {
		return "", errors.New("API_KEY is not set")
	}
	return "Bearer " + key, nil
}

// [/show]
