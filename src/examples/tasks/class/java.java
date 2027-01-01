public class Main {
    static class Account {
        private final String owner;
        private long balance;

        Account(String owner) { this.owner = owner; }

        String owner() { return owner; }
        long balance() { return balance; }

        void deposit(long amount) {
            if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
            balance += amount;
        }
    }

    public static void main(String[] args) {
        var account = new Account("Ann");
        account.deposit(150);
        System.out.println(account.owner() + ": " + account.balance()); // Ann: 150
        try {
            account.deposit(-5);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage()); // amount must be positive
        }
    }
}
