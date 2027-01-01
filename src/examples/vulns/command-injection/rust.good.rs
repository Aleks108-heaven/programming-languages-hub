#![allow(dead_code)]
use std::io;
use std::process::{Command, Output};

// [show]
fn count_lines(filename: &str) -> io::Result<Output> {
    Command::new("wc").args(["-l", "--", filename]).output()
}
// [/show]
