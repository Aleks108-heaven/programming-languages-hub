<?php
// [show]
function readUpload(string $name): string|false
{
    return file_get_contents("/srv/uploads/{$name}");
}
// [/show]
