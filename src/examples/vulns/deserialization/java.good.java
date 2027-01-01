import java.io.*;

class DeserializationGood {
    record Session(int userId) implements Serializable {}

    // [show]
    // Prefer JSON mapped to a known type. If you must keep Java serialization:
    static Session loadSession(InputStream data) throws IOException, ClassNotFoundException {
        var in = new ObjectInputStream(data);
        in.setObjectInputFilter(info -> {
            Class<?> type = info.serialClass();
            if (type == null) return ObjectInputFilter.Status.UNDECIDED;
            return type == Session.class || type == Record.class
                ? ObjectInputFilter.Status.ALLOWED
                : ObjectInputFilter.Status.REJECTED; // an allowlist, not a blocklist
        });
        return (Session) in.readObject();
    }
    // [/show]
}
