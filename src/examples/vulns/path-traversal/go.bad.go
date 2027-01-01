package vulns

import (
	"os"
	"path/filepath"
)

// [show]
func readUpload(name string) ([]byte, error) {
	return os.ReadFile(filepath.Join("/srv/uploads", name))
}

// [/show]
