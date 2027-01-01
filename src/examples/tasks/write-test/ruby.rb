# Run: ruby age_test.rb
require "minitest/autorun"

def working_age?(age)
  raise ArgumentError, "age must be >= 0, got #{age}" if age.negative?

  age.between?(18, 65)
end

class AgeTest < Minitest::Test
  def test_boundaries
    { 17 => false, 18 => true, 65 => true, 66 => false }.each do |age, expected|
      assert_equal expected, working_age?(age), "age #{age}"
    end
  end

  def test_negative_age_is_refused
    assert_raises(ArgumentError) { working_age?(-1) }
  end
end
