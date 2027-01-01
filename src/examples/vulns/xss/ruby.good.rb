require "cgi/escape"

def comment_html(text)
  "<p>#{CGI.escapeHTML(text)}</p>"
end
