from html import escape

def comment_html(text):
    return f"<p>{escape(text)}</p>"  # better still: a template engine that escapes by default
