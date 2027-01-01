def working_age?(age)
  raise ArgumentError, "age must be >= 0, got #{age}" if age.negative?

  age.between?(18, 65)
end

puts "#{working_age?(18)} #{working_age?(66)}" # true false
