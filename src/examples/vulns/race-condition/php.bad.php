<?php
// [show]
function withdraw(PDO $db, int $accountId, int $amount): void
{
    $read = $db->prepare('SELECT balance FROM accounts WHERE id = ?');
    $read->execute([$accountId]);
    $balance = (int) $read->fetchColumn();
    if ($balance < $amount) {
        throw new RuntimeException('not enough money');
    }
    // another request can read the same balance here
    $write = $db->prepare('UPDATE accounts SET balance = ? WHERE id = ?');
    $write->execute([$balance - $amount, $accountId]);
}
// [/show]
