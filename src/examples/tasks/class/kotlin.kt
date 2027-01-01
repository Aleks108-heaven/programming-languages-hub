class Account(val owner: String) {
    var balance = 0L
        private set // readable everywhere, changed only here

    fun deposit(amount: Long) {
        require(amount > 0) { "amount must be positive" }
        balance += amount
    }
}

fun main() {
    val account = Account("Ann")
    account.deposit(150)
    println("${account.owner}: ${account.balance}") // Ann: 150
    try {
        account.deposit(-5)
    } catch (e: IllegalArgumentException) {
        println(e.message) // amount must be positive
    }
}
