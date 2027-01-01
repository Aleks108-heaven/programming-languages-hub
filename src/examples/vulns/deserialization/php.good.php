<?php
// [show]
function loadSession(string $data): array
{
    $session = json_decode($data, true, 16, JSON_THROW_ON_ERROR); // data only
    if (!is_int($session['user_id'] ?? null)) {
        throw new UnexpectedValueException('unexpected session format');
    }
    return ['user_id' => $session['user_id']];
}
// [/show]
