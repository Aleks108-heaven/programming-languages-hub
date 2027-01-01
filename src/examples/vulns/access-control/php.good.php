<?php
// [show]
function getOrder(PDO $db, int $orderId, array $currentUser): array
{
    $query = $db->prepare('SELECT id, total FROM orders WHERE id = ? AND owner_id = ?');
    $query->execute([$orderId, $currentUser['id']]); // from the session, not the request
    return $query->fetch() ?: throw new RuntimeException('order not found');
}
// [/show]
