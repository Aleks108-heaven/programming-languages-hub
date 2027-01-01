package main

import (
	"errors"
	"fmt"
)

func isWorkingAge(age int) (bool, error) {
	if age < 0 {
		return false, errors.New("age must be >= 0")
	}
	return age >= 18 && age <= 65, nil
}

func main() {
	ok, err := isWorkingAge(18)
	fmt.Println(ok, err) // true <nil>
}
