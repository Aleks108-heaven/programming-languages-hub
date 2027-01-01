import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        try {
            System.out.println(Files.readString(Path.of("config.txt")));
        } catch (NoSuchFileException e) {
            System.out.println("config.txt not found");
        }
    }
}
