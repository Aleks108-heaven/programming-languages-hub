#![allow(dead_code)]
use std::sync::Mutex;

// [show]
fn withdraw(balance: &Mutex<u64>, amount: u64) -> Result<(), &'static str> {
    let mut balance = balance.lock().unwrap(); // held until the end
    if *balance < amount {
        return Err("not enough money");
    }
    *balance -= amount;
    Ok(())
}
// [/show]
