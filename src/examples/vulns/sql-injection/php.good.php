<?php
// [show]
function findUser(PDO $db, string $name): array
{
    $query = $db->prepare('SELECT id, name FROM users WHERE name = ?');
    $query->execute([$name]);
    return $query->fetchAll();
}
// [/show]
