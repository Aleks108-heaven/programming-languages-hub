<?php
// [show]
const ALLOWED_HOSTS = ['images.example.com'];

function fetchAvatar(string $url): string|false
{
    $parts = parse_url($url);
    if (($parts['scheme'] ?? '') !== 'https'
        || !in_array($parts['host'] ?? '', ALLOWED_HOSTS, true)) {
        throw new InvalidArgumentException('host not allowed');
    }
    $options = ['http' => ['follow_location' => 0, 'timeout' => 5]];
    return file_get_contents($url, false, stream_context_create($options));
}
// [/show]
