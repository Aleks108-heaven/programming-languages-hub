package vulns

import (
	"context"
	"os/exec"
)

// [show]
func countLines(ctx context.Context, filename string) ([]byte, error) {
	return exec.CommandContext(ctx, "wc", "-l", "--", filename).Output()
}

// [/show]
