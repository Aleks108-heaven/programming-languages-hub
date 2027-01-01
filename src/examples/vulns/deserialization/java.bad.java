import java.io.*;

class DeserializationBad {
    // [show]
    static Object loadSession(InputStream data) throws IOException, ClassNotFoundException {
        return new ObjectInputStream(data).readObject(); // creates any class on the classpath
    }
    // [/show]
}
