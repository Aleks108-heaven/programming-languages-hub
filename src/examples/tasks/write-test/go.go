// Run: go test (file age_test.go)
package age

import (
	"errors"
	"testing"
)

func isWorkingAge(age int) (bool, error) {
	if age < 0 {
		return false, errors.New("age must be >= 0")
	}
	return age >= 18 && age <= 65, nil
}

func TestBoundaries(t *testing.T) {
	cases := map[int]bool{17: false, 18: true, 65: true, 66: false}
	for age, want := range cases {
		got, err := isWorkingAge(age)
		if err != nil || got != want {
			t.Errorf("age %d: got %t, %v; want %t", age, got, err, want)
		}
	}
}

func TestNegativeAge(t *testing.T) {
	if _, err := isWorkingAge(-1); err == nil {
		t.Error("a negative age must be refused")
	}
}
