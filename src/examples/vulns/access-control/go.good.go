package vulns

import (
	"context"
	"database/sql"
)

type User struct{ ID int64 }

// [show]
func orderTotal(ctx context.Context, db *sql.DB, orderID int64, currentUser User) (total int64, err error) {
	err = db.QueryRowContext(ctx,
		"SELECT total FROM orders WHERE id = ? AND owner_id = ?",
		orderID, currentUser.ID).Scan(&total) // sql.ErrNoRows: missing or not yours
	return total, err
}

// [/show]
