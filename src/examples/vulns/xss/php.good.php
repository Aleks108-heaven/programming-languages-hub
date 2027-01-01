<?php
// [show]
function commentHtml(string $text): string
{
    return '<p>' . htmlspecialchars($text, ENT_QUOTES, 'UTF-8') . '</p>';
}
// [/show]
