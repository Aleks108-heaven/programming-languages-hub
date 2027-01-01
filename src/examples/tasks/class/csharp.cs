var account = new Account("Ann");
account.Deposit(150);
Console.WriteLine($"{account.Owner}: {account.Balance}"); // Ann: 150
try
{
    account.Deposit(-5);
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message); // amount must be positive
}

class Account(string owner)
{
    public string Owner { get; } = owner;
    public long Balance { get; private set; } // readable everywhere, changed only here

    public void Deposit(long amount)
    {
        if (amount <= 0) throw new InvalidOperationException("amount must be positive");
        Balance += amount;
    }
}
