require "net/http"

ALLOWED_HOSTS = ["images.example.com"].freeze

def fetch_avatar(input)
  url = URI.parse(input)
  unless url.is_a?(URI::HTTPS) && ALLOWED_HOSTS.include?(url.host)
    raise ArgumentError, "host not allowed"
  end

  # Net::HTTP does not follow redirects by itself
  Net::HTTP.start(url.host, 443, use_ssl: true, read_timeout: 5) do |http|
    http.get(url.request_uri).body
  end
end
