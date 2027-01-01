<?php
// [show]
function archiveLog(string $file): string
{
    if (!str_ends_with($file, '.log')) {
        throw new InvalidArgumentException('only log files');
    }
    $size = filesize($file);
    if ($size === 0) {
        return 'nothing to do';
    }
    shell_exec("gzip -k {$file}"); // [bug]
    return "archived {$size} bytes";
}
// [/show]
