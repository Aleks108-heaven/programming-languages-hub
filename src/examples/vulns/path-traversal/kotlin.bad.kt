import java.nio.file.Files
import java.nio.file.Path

// [show]
val UPLOADS: Path = Path.of("/srv/uploads")

fun readUpload(name: String): ByteArray = Files.readAllBytes(UPLOADS.resolve(name))
// [/show]
