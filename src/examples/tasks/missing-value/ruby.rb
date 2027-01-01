EMAILS = { "ann" => "ann@example.com" }.freeze

def email_domain(user)
  EMAILS[user]&.split("@")&.last # &. stops at nil
end

puts email_domain("ann") || "no email" # example.com
puts email_domain("bob") || "no email" # no email
