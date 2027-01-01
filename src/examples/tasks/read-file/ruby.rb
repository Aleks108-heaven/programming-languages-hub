begin
  puts File.read("config.txt", encoding: "UTF-8")
rescue Errno::ENOENT
  puts "config.txt not found"
end
