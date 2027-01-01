<?php
declare(strict_types=1);

$emails = ['ann' => 'ann@example.com'];

$emailDomain = function (string $user) use ($emails): ?string {
    $email = $emails[$user] ?? null; // ?? avoids the undefined-key warning
    return $email === null ? null : explode('@', $email)[1];
};

echo $emailDomain('ann') ?? 'no email', PHP_EOL; // example.com
echo $emailDomain('bob') ?? 'no email', PHP_EOL; // no email
