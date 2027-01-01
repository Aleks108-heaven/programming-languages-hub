require "net/http"

API_URL = ENV.fetch("API_URL", "http://localhost:8000")

def get_text(path)
  url = URI(API_URL + path)
  response = Net::HTTP.start(url.host, url.port, open_timeout: 5, read_timeout: 5) do |http|
    http.get(url.request_uri)
  end
  response.is_a?(Net::HTTPSuccess) ? response.body : "status #{response.code}"
end

puts get_text("/greeting") # hello
puts get_text("/missing") # status 404
