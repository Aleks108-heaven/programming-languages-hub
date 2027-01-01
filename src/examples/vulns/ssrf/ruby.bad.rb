require "open-uri"

def fetch_avatar(url)
  URI.parse(url).open.read
end
