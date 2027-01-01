import java.security.SecureRandom
import java.util.HexFormat

private val random = SecureRandom()

fun resetToken(): String {
    val bytes = ByteArray(32) // 256 bits
    random.nextBytes(bytes)
    return HexFormat.of().formatHex(bytes)
}
