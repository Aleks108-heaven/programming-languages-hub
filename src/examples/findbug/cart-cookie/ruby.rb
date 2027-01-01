require "json"

# [show]
def load_cart(cookie)
  return [] if cookie.nil? || cookie.empty?

  data = cookie.unpack1("m0") # Base64
  cart = Marshal.load(data) # [bug]
  cart.first(50).map do |item|
    { "id" => Integer(item["id"]), "count" => Integer(item["count"]) }
  end
end
# [/show]
