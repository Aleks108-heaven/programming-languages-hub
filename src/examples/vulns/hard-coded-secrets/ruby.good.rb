def authorization
  "Bearer #{ENV.fetch("API_KEY")}" # KeyError at once if it is missing
end
