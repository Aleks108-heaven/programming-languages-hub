struct Account {
    owner: String,
    balance: u64, // private outside this module
}

impl Account {
    fn new(owner: &str) -> Self {
        Self { owner: owner.to_string(), balance: 0 }
    }

    fn deposit(&mut self, amount: i64) -> Result<(), &'static str> {
        match u64::try_from(amount) {
            Ok(amount) if amount > 0 => self.balance += amount,
            _ => return Err("amount must be positive"),
        }
        Ok(())
    }
}

fn main() {
    let mut account = Account::new("Ann");
    account.deposit(150).expect("150 is positive");
    println!("{}: {}", account.owner, account.balance); // Ann: 150
    if let Err(error) = account.deposit(-5) {
        println!("{error}"); // amount must be positive
    }
}
