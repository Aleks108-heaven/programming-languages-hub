<?php
// Run: vendor/bin/phpunit AgeTest.php
declare(strict_types=1);

use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;

function isWorkingAge(int $age): bool
{
    if ($age < 0) {
        throw new InvalidArgumentException("age must be >= 0, got {$age}");
    }
    return $age >= 18 && $age <= 65;
}

final class AgeTest extends TestCase
{
    #[TestWith([17, false])]
    #[TestWith([18, true])]
    #[TestWith([65, true])]
    #[TestWith([66, false])]
    public function testBoundaries(int $age, bool $expected): void
    {
        $this->assertSame($expected, isWorkingAge($age));
    }

    public function testNegativeAgeIsRefused(): void
    {
        $this->expectException(InvalidArgumentException::class);
        isWorkingAge(-1);
    }
}
