<?php
// [show]
function authorization(): string
{
    $key = getenv('API_KEY');
    if ($key === false) {
        throw new RuntimeException('API_KEY is not set');
    }
    return "Bearer {$key}";
}
// [/show]
