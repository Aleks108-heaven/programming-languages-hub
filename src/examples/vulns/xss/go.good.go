package vulns

import (
	"html/template"
	"io"
)

// [show]
// import "html/template": escapes for the place the value lands in
var page = template.Must(template.New("comment").Parse(`<p>{{.}}</p>`))

func writeComment(w io.Writer, text string) error {
	return page.Execute(w, text)
}

// [/show]
