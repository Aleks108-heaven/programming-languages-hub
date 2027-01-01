use serde::Deserialize; // crates: serde and serde_json

#[derive(Deserialize)]
struct User {
    name: String,
    age: u32,
    tags: Vec<String>,
}

fn summary(text: &str) -> String {
    match serde_json::from_str::<User>(text) {
        Ok(user) => format!("{} {} {}", user.name, user.age, user.tags.join(", ")),
        Err(_) => "not valid JSON".to_string(),
    }
}

fn main() {
    println!("{}", summary(r#"{"name": "Ann", "age": 30, "tags": ["qa", "go"]}"#)); // Ann 30 qa, go
    println!("{}", summary("{oops")); // not valid JSON
}
