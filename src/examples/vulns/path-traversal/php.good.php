<?php
// [show]
function readUpload(string $name): string|false
{
    $base = realpath('/srv/uploads');
    $file = realpath("{$base}/{$name}"); // follows ".." and symlinks
    if ($base === false || $file === false
        || !str_starts_with($file, $base . DIRECTORY_SEPARATOR)) {
        throw new RuntimeException('outside the uploads folder');
    }
    return file_get_contents($file);
}
// [/show]
