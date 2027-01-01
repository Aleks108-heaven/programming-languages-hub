class Account
  attr_reader :owner, :balance # readable, but not writable from outside

  def initialize(owner)
    @owner = owner
    @balance = 0
  end

  def deposit(amount)
    raise ArgumentError, "amount must be positive" unless amount.positive?

    @balance += amount
  end
end

account = Account.new("Ann")
account.deposit(150)
puts "#{account.owner}: #{account.balance}" # Ann: 150
begin
  account.deposit(-5)
rescue ArgumentError => e
  puts e.message # amount must be positive
end
