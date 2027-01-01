import java.nio.file.Files
import java.nio.file.Path

// [show]
val UPLOADS: Path = Path.of("/srv/uploads")

fun readUpload(name: String): ByteArray {
    val base = UPLOADS.toRealPath()
    val file = base.resolve(name).toRealPath() // follows ".." and symlinks
    require(file.startsWith(base)) { "outside the uploads folder" }
    return Files.readAllBytes(file)
}
// [/show]
