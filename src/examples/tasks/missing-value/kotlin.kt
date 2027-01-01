val emails = mapOf("ann" to "ann@example.com")

fun emailDomain(user: String): String? = emails[user]?.substringAfter("@") // ?. stops at null

fun main() {
    println(emailDomain("ann") ?: "no email") // example.com
    println(emailDomain("bob") ?: "no email") // no email
}
