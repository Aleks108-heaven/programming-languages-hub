counts = "the cat and the hat".split.tally
counts.sort.each { |word, n| puts "#{word} #{n}" }
# and 1 / cat 1 / hat 1 / the 2
