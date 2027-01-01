package main

import (
	"fmt"
	"maps"
	"slices"
	"strings"
)

func main() {
	counts := make(map[string]int)
	for _, word := range strings.Fields("the cat and the hat") {
		counts[word]++ // a missing key reads as 0
	}
	for _, word := range slices.Sorted(maps.Keys(counts)) {
		fmt.Println(word, counts[word])
	}
	// and 1 / cat 1 / hat 1 / the 2
}
