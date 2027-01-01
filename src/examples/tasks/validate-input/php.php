<?php
declare(strict_types=1);

function isWorkingAge(int $age): bool
{
    if ($age < 0) {
        throw new InvalidArgumentException("age must be >= 0, got {$age}");
    }
    return $age >= 18 && $age <= 65;
}

var_dump(isWorkingAge(18), isWorkingAge(66)); // bool(true) bool(false)
