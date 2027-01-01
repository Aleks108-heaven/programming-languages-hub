export function changeEmail(request, session, users) {
  // the browser sends the session cookie by itself
  users.get(session.userId).email = request.body.email;
}
