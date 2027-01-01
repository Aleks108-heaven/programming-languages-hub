import java.nio.file.NoSuchFileException
import java.nio.file.Path
import kotlin.io.path.readText

fun main() {
    try {
        println(Path.of("config.txt").readText())
    } catch (e: NoSuchFileException) {
        println("config.txt not found")
    }
}
