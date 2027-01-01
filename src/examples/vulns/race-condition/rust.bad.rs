#![allow(dead_code)]
use std::sync::Mutex;

// [show]
fn withdraw(balance: &Mutex<u64>, amount: u64) -> Result<(), &'static str> {
    let current = *balance.lock().unwrap(); // the lock is released at once
    if current < amount {
        return Err("not enough money");
    }
    // another thread can read the same balance here
    *balance.lock().unwrap() = current - amount;
    Ok(())
}
// [/show]
