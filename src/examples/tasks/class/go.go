package main

import (
	"errors"
	"fmt"
)

// Account has no class keyword behind it: a struct plus functions attached to it.
type Account struct {
	Owner   string
	balance int64 // a small first letter hides it from other packages
}

func (a *Account) Balance() int64 { return a.balance }

func (a *Account) Deposit(amount int64) error {
	if amount <= 0 {
		return errors.New("amount must be positive")
	}
	a.balance += amount
	return nil
}

func main() {
	account := &Account{Owner: "Ann"}
	if err := account.Deposit(150); err != nil {
		panic(err)
	}
	fmt.Printf("%s: %d\n", account.Owner, account.Balance()) // Ann: 150
	if err := account.Deposit(-5); err != nil {
		fmt.Println(err) // amount must be positive
	}
}
