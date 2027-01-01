#![allow(dead_code)]
use std::{fs, io};

// [show]
const UPLOADS: &str = "/srv/uploads";

fn read_upload(name: &str) -> io::Result<Vec<u8>> {
    let base = fs::canonicalize(UPLOADS)?;
    let file = fs::canonicalize(base.join(name))?; // follows ".." and symlinks
    if !file.starts_with(&base) {
        return Err(io::ErrorKind::PermissionDenied.into());
    }
    fs::read(file)
}
// [/show]
