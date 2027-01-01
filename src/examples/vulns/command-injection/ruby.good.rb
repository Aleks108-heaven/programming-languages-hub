require "open3"

def count_lines(filename)
  output, _status = Open3.capture2("wc", "-l", "--", filename)
  output
end
