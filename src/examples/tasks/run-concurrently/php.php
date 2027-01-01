<?php
declare(strict_types=1);

// PHP handles one request per process. For concurrent I/O, start several
// operations and wait for them together: here two child processes.
$start = fn(string $name) => popen(
    escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg("sleep(1); echo '{$name} done';"),
    'r',
);
$jobs = array_map($start, ['users', 'orders']);
echo implode(', ', array_map(stream_get_contents(...), $jobs)), PHP_EOL; // ~1 s total
array_map(pclose(...), $jobs);
