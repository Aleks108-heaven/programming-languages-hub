package vulns

import (
	"context"
	"database/sql"
	"fmt"
)

// [show]
func findUser(ctx context.Context, db *sql.DB, name string) (*sql.Rows, error) {
	query := fmt.Sprintf("SELECT id, name FROM users WHERE name = '%s'", name)
	return db.QueryContext(ctx, query)
}

// [/show]
