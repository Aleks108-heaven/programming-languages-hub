package vulns

import (
	"context"
	"database/sql"
)

// [show]
func findUser(ctx context.Context, db *sql.DB, name string) (*sql.Rows, error) {
	// PostgreSQL drivers write the placeholder as $1
	return db.QueryContext(ctx, "SELECT id, name FROM users WHERE name = ?", name)
}

// [/show]
