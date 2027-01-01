<?php
// [show]
function resetToken(): string
{
    return md5((string) mt_rand());
}
// [/show]
