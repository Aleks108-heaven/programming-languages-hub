use std::fs;
use std::io::ErrorKind;

fn main() {
    match fs::read_to_string("config.txt") {
        Ok(text) => println!("{text}"),
        Err(e) if e.kind() == ErrorKind::NotFound => println!("config.txt not found"),
        Err(e) => panic!("{e}"),
    }
}
