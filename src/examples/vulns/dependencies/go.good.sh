go mod verify
go build -mod=readonly ./...  # exactly what go.sum allows
govulncheck ./...             # known holes in code you call
