<?php
// [show]
function loadSession(string $data): mixed
{
    return unserialize($data); // creates objects and triggers __wakeup(), __destruct()
}
// [/show]
