package vulns

import "crypto/rand"

// [show]
func resetToken() string {
	return rand.Text() // crypto/rand, Go 1.24+: at least 128 bits
}

// [/show]
