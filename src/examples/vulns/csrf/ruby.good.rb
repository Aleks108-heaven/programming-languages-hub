require "openssl"

def change_email(session, form, users)
  # the token was created at login and put into our own form
  unless OpenSSL.secure_compare(session[:csrf_token], form["csrf_token"].to_s)
    raise ArgumentError, "request from another site"
  end

  users[session[:user_id]][:email] = form["email"]
end
