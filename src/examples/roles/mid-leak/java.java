import java.util.*;

class ProductCache {
    record Product(long id) {}

    // Leak: a static map keeps every product reachable, so the GC can never free it
    static final Map<Long, Product> LEAKY = new HashMap<>();

    // Fix: bound it; the eldest (least recently used) entry is dropped
    static final Map<Long, Product> BOUNDED = new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<Long, Product> eldest) {
            return size() > 1000; // wrap in Collections.synchronizedMap to share between threads
        }
    };
}
