<?php
declare(strict_types=1);

$counts = array_count_values(explode(' ', 'the cat and the hat'));
ksort($counts);
foreach ($counts as $word => $n) {
    echo "{$word} {$n}", PHP_EOL;
}
// and 1 / cat 1 / hat 1 / the 2
