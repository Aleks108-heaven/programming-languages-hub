<?php
// [show]
function findUser(PDO $db, string $name): array
{
    $query = "SELECT id, name FROM users WHERE name = '{$name}'";
    return $db->query($query)->fetchAll();
}
// [/show]
