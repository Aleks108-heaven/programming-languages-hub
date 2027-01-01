<?php
// [show]
function withdraw(PDO $db, int $accountId, int $amount): void
{
    $change = $db->prepare(
        'UPDATE accounts SET balance = balance - :sum WHERE id = :id AND balance >= :min');
    $change->execute(['sum' => $amount, 'id' => $accountId, 'min' => $amount]);
    if ($change->rowCount() === 0) { // one step: check and change together
        throw new RuntimeException('not enough money');
    }
}
// [/show]
