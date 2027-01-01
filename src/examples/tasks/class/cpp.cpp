#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>

class Account {
public:
    explicit Account(std::string owner) : owner_(std::move(owner)) {}

    const std::string& owner() const { return owner_; }
    long long balance() const { return balance_; }

    void deposit(long long amount) {
        if (amount <= 0) throw std::invalid_argument("amount must be positive");
        balance_ += amount;
    }

private:
    std::string owner_;
    long long balance_ = 0;
};

int main() {
    Account account("Ann");
    account.deposit(150);
    std::cout << account.owner() << ": " << account.balance() << '\n'; // Ann: 150
    try {
        account.deposit(-5);
    } catch (const std::invalid_argument& error) {
        std::cout << error.what() << '\n'; // amount must be positive
    }
}
