class Account {
  readonly owner: string;
  #balance = 0; // really private, also while the program runs

  constructor(owner: string) {
    this.owner = owner;
  }

  get balance(): number {
    return this.#balance;
  }

  deposit(amount: number): void {
    if (amount <= 0) throw new RangeError("amount must be positive");
    this.#balance += amount;
  }
}

const account = new Account("Ann");
account.deposit(150);
console.log(`${account.owner}: ${account.balance}`); // Ann: 150
try {
  account.deposit(-5);
} catch (error) {
  if (error instanceof RangeError) console.log(error.message); // amount must be positive
}
