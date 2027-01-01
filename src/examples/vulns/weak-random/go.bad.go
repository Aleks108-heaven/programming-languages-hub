package vulns

import (
	"math/rand/v2"
	"strconv"
)

// [show]
func resetToken() string {
	return strconv.FormatInt(rand.Int64(), 36) // math/rand
}

// [/show]
