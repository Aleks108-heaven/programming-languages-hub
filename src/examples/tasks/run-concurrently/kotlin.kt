import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

suspend fun fetch(name: String): String {
    delay(1000) // stands in for a network call
    return "$name done"
}

fun main() = runBlocking {
    val users = async { fetch("users") }
    val orders = async { fetch("orders") }
    println("${users.await()}, ${orders.await()}") // ~1 s total
}
