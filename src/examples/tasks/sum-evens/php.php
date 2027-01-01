<?php
declare(strict_types=1);

$nums = [1, 2, 3, 4, 5, 6];
$total = array_sum(array_filter($nums, fn(int $n): bool => $n % 2 === 0));
echo $total, PHP_EOL; // 12
