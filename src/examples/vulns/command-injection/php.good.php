<?php
// [show]
function countLines(string $filename): string
{
    // an array command skips the shell
    $process = proc_open(['wc', '-l', '--', $filename], [1 => ['pipe', 'w']], $pipes);
    $output = stream_get_contents($pipes[1]);
    proc_close($process);
    return $output;
}
// [/show]
