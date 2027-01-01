import java.net.URI

// [show]
fun fetchAvatar(url: String): ByteArray =
    URI.create(url).toURL().readBytes() // even file:///etc/passwd works
// [/show]
