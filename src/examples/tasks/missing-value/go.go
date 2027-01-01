package main

import (
	"fmt"
	"strings"
)

var emails = map[string]string{"ann": "ann@example.com"}

func emailDomain(user string) (string, bool) {
	email, ok := emails[user] // ok is false when the key is missing
	if !ok {
		return "", false
	}
	_, domain, found := strings.Cut(email, "@")
	return domain, found
}

func main() {
	for _, user := range []string{"ann", "bob"} {
		if domain, ok := emailDomain(user); ok {
			fmt.Println(domain) // example.com
		} else {
			fmt.Println("no email") // no email
		}
	}
}
