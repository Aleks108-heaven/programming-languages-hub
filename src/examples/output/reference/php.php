<?php
$list = [1, 2, 3];
foreach ($list as &$item) {}
foreach ($list as $item) {}
echo implode(" ", $list);
