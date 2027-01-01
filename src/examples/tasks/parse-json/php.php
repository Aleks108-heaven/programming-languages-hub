<?php
declare(strict_types=1);

function summary(string $text): string
{
    try {
        $user = json_decode($text, associative: true, flags: JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        return 'not valid JSON';
    }
    return "{$user['name']} {$user['age']} " . implode(', ', $user['tags']);
}

echo summary('{"name": "Ann", "age": 30, "tags": ["qa", "go"]}'), PHP_EOL; // Ann 30 qa, go
echo summary('{oops'), PHP_EOL; // not valid JSON
