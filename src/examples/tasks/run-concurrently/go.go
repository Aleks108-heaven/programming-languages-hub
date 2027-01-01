package main

import (
	"fmt"
	"sync"
	"time"
)

func fetch(name string) string {
	time.Sleep(time.Second) // stands in for a network call
	return name + " done"
}

func main() {
	names := []string{"users", "orders"}
	results := make([]string, len(names))
	var wg sync.WaitGroup
	for i, name := range names {
		wg.Add(1)
		go func() {
			defer wg.Done()
			results[i] = fetch(name)
		}()
	}
	wg.Wait()
	fmt.Println(results) // ~1 s total
}
