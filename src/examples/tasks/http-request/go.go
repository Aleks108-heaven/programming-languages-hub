package main

import (
	"cmp"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"time"
)

var apiURL = cmp.Or(os.Getenv("API_URL"), "http://localhost:8000")
var client = &http.Client{Timeout: 5 * time.Second} // the default client waits forever

func getText(path string) (string, error) {
	response, err := client.Get(apiURL + path)
	if err != nil {
		return "", err
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK { // a 404 is not an error for Get
		return fmt.Sprintf("status %d", response.StatusCode), nil
	}
	body, err := io.ReadAll(response.Body)
	return string(body), err
}

func main() {
	for _, path := range []string{"/greeting", "/missing"} {
		text, err := getText(path)
		if err != nil {
			log.Fatal(err)
		}
		fmt.Println(text) // hello, then status 404
	}
}
