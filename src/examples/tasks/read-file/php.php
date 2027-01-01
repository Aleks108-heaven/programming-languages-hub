<?php
declare(strict_types=1);

// file_get_contents() warns and returns false instead of throwing
if (!is_file('config.txt')) {
    echo 'config.txt not found', PHP_EOL;
    exit;
}
$text = file_get_contents('config.txt');
if ($text === false) {
    throw new RuntimeException('config.txt exists but could not be read');
}
echo $text, PHP_EOL;
