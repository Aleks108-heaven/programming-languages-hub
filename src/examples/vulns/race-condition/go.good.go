package vulns

import (
	"context"
	"database/sql"
	"errors"
)

// [show]
var errNoMoney = errors.New("not enough money")

func withdraw(ctx context.Context, db *sql.DB, accountID, amount int64) error {
	result, err := db.ExecContext(ctx,
		"UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?",
		amount, accountID, amount) // one step: check and change together
	if err != nil {
		return err
	}
	changed, err := result.RowsAffected()
	if err == nil && changed == 0 {
		return errNoMoney
	}
	return err
}

// [/show]
