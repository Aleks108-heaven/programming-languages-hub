package vulns

import (
	"context"
	"database/sql"
	"errors"
)

// [show]
var errNoMoney = errors.New("not enough money")

func withdraw(ctx context.Context, db *sql.DB, accountID, amount int64) error {
	var balance int64
	row := db.QueryRowContext(ctx, "SELECT balance FROM accounts WHERE id = ?", accountID)
	if err := row.Scan(&balance); err != nil {
		return err
	}
	if balance < amount {
		return errNoMoney
	}
	// another request can read the same balance here
	_, err := db.ExecContext(ctx,
		"UPDATE accounts SET balance = ? WHERE id = ?", balance-amount, accountID)
	return err
}

// [/show]
