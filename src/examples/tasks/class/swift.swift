enum AccountError: Error {
    case notPositive
}

final class Account {
    let owner: String
    private(set) var balance = 0 // readable everywhere, changed only here

    init(owner: String) {
        self.owner = owner
    }

    func deposit(_ amount: Int) throws {
        guard amount > 0 else { throw AccountError.notPositive }
        balance += amount
    }
}

let account = Account(owner: "Ann")
try account.deposit(150)
print("\(account.owner): \(account.balance)") // Ann: 150
do {
    try account.deposit(-5)
} catch AccountError.notPositive {
    print("amount must be positive")
}
