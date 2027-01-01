import kotlin.random.Random

fun resetToken(): String = Random.nextLong().toString(16)
