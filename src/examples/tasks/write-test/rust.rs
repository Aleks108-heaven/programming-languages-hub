// Run: cargo test
fn is_working_age(age: i32) -> Result<bool, String> {
    if age < 0 {
        return Err(format!("age must be >= 0, got {age}"));
    }
    Ok((18..=65).contains(&age))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn checks_the_boundaries() {
        for (age, expected) in [(17, false), (18, true), (65, true), (66, false)] {
            assert_eq!(is_working_age(age), Ok(expected), "age {age}");
        }
    }

    #[test]
    fn refuses_a_negative_age() {
        assert!(is_working_age(-1).is_err());
    }
}
