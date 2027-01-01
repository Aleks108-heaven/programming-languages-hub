import java.io.IOException;
import java.nio.file.*;

class PathTraversalGood {
    // [show]
    static final Path UPLOADS = Path.of("/srv/uploads");

    static byte[] readUpload(String name) throws IOException {
        Path base = UPLOADS.toRealPath();
        Path file = base.resolve(name).toRealPath(); // follows ".." and symlinks
        if (!file.startsWith(base)) {
            throw new SecurityException("outside the uploads folder");
        }
        return Files.readAllBytes(file);
    }
    // [/show]
}
