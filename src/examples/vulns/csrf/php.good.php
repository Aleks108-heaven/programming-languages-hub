<?php
// [show]
function changeEmail(array $session, array $form, array &$users): void
{
    // the token was created at login and put into our own form
    if (!hash_equals($session['csrf_token'], $form['csrf_token'] ?? '')) {
        throw new RuntimeException('request from another site');
    }
    $users[$session['user_id']]['email'] = $form['email'];
}
// [/show]
