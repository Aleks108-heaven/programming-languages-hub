package vulns

import "os/exec"

// [show]
func countLines(filename string) ([]byte, error) {
	return exec.Command("sh", "-c", "wc -l "+filename).Output()
}

// [/show]
