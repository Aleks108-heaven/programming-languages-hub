package main

import "fmt"

func main() {
	all := []int{1, 2, 3}
	some := all[:2]
	some = append(some, 99)
	fmt.Println(all, some)
}
