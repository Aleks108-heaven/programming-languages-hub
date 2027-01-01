<?php
// [show]
function changeEmail(array $session, array $form, array &$users): void
{
    // the browser sends the session cookie by itself
    $users[$session['user_id']]['email'] = $form['email'];
}
// [/show]
