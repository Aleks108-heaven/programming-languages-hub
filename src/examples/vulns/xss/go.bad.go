package vulns

import (
	"io"
	"text/template"
)

// [show]
// import "text/template": no escaping
var page = template.Must(template.New("comment").Parse(`<p>{{.}}</p>`))

func writeComment(w io.Writer, text string) error {
	return page.Execute(w, text)
}

// [/show]
