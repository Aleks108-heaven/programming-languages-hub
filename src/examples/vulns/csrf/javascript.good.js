export function changeEmail(request, session, users) {
  // Every current browser sends this header, and a page can't change it
  if (request.headers["sec-fetch-site"] !== "same-origin") {
    throw new Error("request from another site");
  }
  users.get(session.userId).email = request.body.email;
}
