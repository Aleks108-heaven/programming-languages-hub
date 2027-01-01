import java.io.InputStream
import java.io.ObjectInputStream

// [show]
fun loadSession(data: InputStream): Any =
    ObjectInputStream(data).readObject() // creates any class on the classpath
// [/show]
