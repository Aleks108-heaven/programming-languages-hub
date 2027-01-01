<?php
// [show]
function fetchAvatar(string $url): string|false
{
    return file_get_contents($url); // also opens file:// and php:// addresses
}
// [/show]
