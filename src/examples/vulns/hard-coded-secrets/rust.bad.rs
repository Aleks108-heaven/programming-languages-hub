#![allow(dead_code)]
// [show]
const API_KEY: &str = "example-key-in-the-code";

fn authorization() -> String {
    format!("Bearer {API_KEY}")
}
// [/show]
