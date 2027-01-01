func TestIsWorkingAge(t *testing.T) {
	tests := []struct {
		name string
		age  int
		want bool
	}{
		{"below", 17, false},
		{"lower bound", 18, true},
		{"upper bound", 65, true},
		{"above", 66, false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := isWorkingAge(tt.age)
			if err != nil || got != tt.want {
				t.Errorf("isWorkingAge(%d) = %v, %v; want %v", tt.age, got, err, tt.want)
			}
		})
	}
}
