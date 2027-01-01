<?php
declare(strict_types=1);

final class Account
{
    private int $balance = 0;

    public function __construct(public readonly string $owner) {}

    public function balance(): int
    {
        return $this->balance;
    }

    public function deposit(int $amount): void
    {
        if ($amount <= 0) {
            throw new InvalidArgumentException('amount must be positive');
        }
        $this->balance += $amount;
    }
}

$account = new Account('Ann');
$account->deposit(150);
echo "{$account->owner}: {$account->balance()}", PHP_EOL; // Ann: 150
try {
    $account->deposit(-5);
} catch (InvalidArgumentException $e) {
    echo $e->getMessage(), PHP_EOL; // amount must be positive
}
