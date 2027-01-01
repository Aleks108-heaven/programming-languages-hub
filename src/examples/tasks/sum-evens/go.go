package main

import "fmt"

func main() {
	nums := []int{1, 2, 3, 4, 5, 6}
	total := 0
	for _, n := range nums {
		if n%2 == 0 {
			total += n
		}
	}
	fmt.Println(total) // 12
}
