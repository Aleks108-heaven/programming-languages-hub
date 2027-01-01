<?php
// [show]
function resetToken(): string
{
    return bin2hex(random_bytes(32)); // 256 bits
}
// [/show]
