require "json"

def summary(text)
  user = JSON.parse(text)
  "#{user["name"]} #{user["age"]} #{user["tags"].join(", ")}"
rescue JSON::ParserError
  "not valid JSON"
end

puts summary('{"name": "Ann", "age": 30, "tags": ["qa", "go"]}') # Ann 30 qa, go
puts summary("{oops") # not valid JSON
