def change_email(session, form, users)
  # the browser sends the session cookie by itself
  users[session[:user_id]][:email] = form["email"]
end
