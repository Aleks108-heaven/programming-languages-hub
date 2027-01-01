package main

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
)

func main() {
	data, err := os.ReadFile("config.txt")
	if errors.Is(err, fs.ErrNotExist) {
		fmt.Println("config.txt not found")
		return
	}
	if err != nil {
		panic(err)
	}
	fmt.Print(string(data))
}
