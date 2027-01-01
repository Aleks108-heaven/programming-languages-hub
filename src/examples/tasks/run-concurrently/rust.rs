use std::thread;
use std::time::Duration;

fn fetch(name: &str) -> String {
    thread::sleep(Duration::from_secs(1)); // stands in for a network call
    format!("{name} done")
}

fn main() {
    let (users, orders) = thread::scope(|s| {
        let a = s.spawn(|| fetch("users"));
        let b = s.spawn(|| fetch("orders"));
        (a.join().unwrap(), b.join().unwrap())
    });
    println!("{users}, {orders}"); // ~1 s total
}
