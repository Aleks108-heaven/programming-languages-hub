class Account:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0  # the underscore says: don't touch from outside

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount


account = Account("Ann")
account.deposit(150)
print(f"{account.owner}: {account.balance}")  # Ann: 150
try:
    account.deposit(-5)
except ValueError as error:
    print(error)  # amount must be positive
