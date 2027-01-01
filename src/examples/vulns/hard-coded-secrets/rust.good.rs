#![allow(dead_code)]
use std::env::{self, VarError};

// [show]
fn authorization() -> Result<String, VarError> {
    let key = env::var("API_KEY")?;
    Ok(format!("Bearer {key}"))
}
// [/show]
