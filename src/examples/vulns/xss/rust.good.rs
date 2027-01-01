#![allow(dead_code)]
/// Stand-in for the html-escape crate, so that this file compiles on its own.
mod html_escape {
    pub fn encode_text(s: &str) -> String {
        s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;")
    }
}

// [show]
// html_escape is a crate; templates such as Askama escape by themselves
fn comment_html(text: &str) -> String {
    format!("<p>{}</p>", html_escape::encode_text(text))
}
// [/show]
