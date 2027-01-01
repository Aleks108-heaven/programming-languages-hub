<?php
// [show]
function countLines(string $filename): ?string
{
    return shell_exec("wc -l {$filename}");
}
// [/show]
