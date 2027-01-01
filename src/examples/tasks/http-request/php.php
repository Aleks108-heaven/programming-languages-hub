<?php
declare(strict_types=1);

$apiUrl = getenv('API_URL') ?: 'http://localhost:8000';

function fetchText(string $url): string
{
    $curl = curl_init($url);
    curl_setopt_array($curl, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 5]);
    $body = curl_exec($curl);
    if ($body === false) {
        throw new RuntimeException(curl_error($curl));
    }
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    return $status === 200 ? $body : "status {$status}";
}

echo fetchText("{$apiUrl}/greeting"), PHP_EOL; // hello
echo fetchText("{$apiUrl}/missing"), PHP_EOL; // status 404
