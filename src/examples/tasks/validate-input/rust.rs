fn is_working_age(age: i32) -> Result<bool, String> {
    if age < 0 {
        return Err(format!("age must be >= 0, got {age}"));
    }
    Ok((18..=65).contains(&age))
}

fn main() {
    println!("{:?}", is_working_age(18)); // Ok(true)
    println!("{:?}", is_working_age(-1)); // Err("age must be >= 0, got -1")
}
