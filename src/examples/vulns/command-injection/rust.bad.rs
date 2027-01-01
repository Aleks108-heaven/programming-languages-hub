#![allow(dead_code)]
use std::io;
use std::process::{Command, Output};

// [show]
fn count_lines(filename: &str) -> io::Result<Output> {
    Command::new("sh").arg("-c").arg(format!("wc -l {filename}")).output()
}
// [/show]
