package main

import (
	"encoding/json"
	"fmt"
	"strings"
)

type User struct {
	Name string   `json:"name"`
	Age  int      `json:"age"`
	Tags []string `json:"tags"`
}

func summary(text string) string {
	var user User
	if err := json.Unmarshal([]byte(text), &user); err != nil {
		return "not valid JSON"
	}
	return fmt.Sprintf("%s %d %s", user.Name, user.Age, strings.Join(user.Tags, ", "))
}

func main() {
	fmt.Println(summary(`{"name": "Ann", "age": 30, "tags": ["qa", "go"]}`)) // Ann 30 qa, go
	fmt.Println(summary("{oops"))                                            // not valid JSON
}
