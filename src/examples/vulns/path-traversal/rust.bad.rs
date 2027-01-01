#![allow(dead_code)]
use std::path::Path;
use std::{fs, io};

// [show]
const UPLOADS: &str = "/srv/uploads";

fn read_upload(name: &str) -> io::Result<Vec<u8>> {
    fs::read(Path::new(UPLOADS).join(name))
}
// [/show]
