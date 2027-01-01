def fetch(name)
  sleep 1 # stands in for a network call; the thread lets others run while it waits
  "#{name} done"
end

threads = %w[users orders].map { |name| Thread.new { fetch(name) } }
puts threads.map(&:value).join(", ") # ~1 s total
