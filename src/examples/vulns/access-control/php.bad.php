<?php
// [show]
function getOrder(PDO $db, int $orderId, array $currentUser): array|false
{
    $query = $db->prepare('SELECT id, total FROM orders WHERE id = ?');
    $query->execute([$orderId]);
    return $query->fetch();
}
// [/show]
