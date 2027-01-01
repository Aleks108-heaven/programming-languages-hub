package vulns

import (
	"io"
	"os"
)

// [show]
func readUpload(name string) ([]byte, error) {
	root, err := os.OpenRoot("/srv/uploads") // Go 1.24+: cannot be escaped
	if err != nil {
		return nil, err
	}
	defer root.Close()
	file, err := root.Open(name)
	if err != nil {
		return nil, err
	}
	defer file.Close()
	return io.ReadAll(io.LimitReader(file, 10<<20)) // at most 10 MB
}

// [/show]
