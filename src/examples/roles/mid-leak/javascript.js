// Leak: the cache grows forever and keeps every product in memory
const cache = new Map();
export async function getProduct(id) {
  if (!cache.has(id)) cache.set(id, await fetchProduct(id));
  return cache.get(id);
}

// Fix: bound the cache (or use an LRU library with a TTL)
const MAX_ENTRIES = 1000;
const bounded = new Map();
export async function getProductBounded(id) {
  if (!bounded.has(id)) {
    if (bounded.size >= MAX_ENTRIES) bounded.delete(bounded.keys().next().value); // evict oldest
    bounded.set(id, await fetchProduct(id));
  }
  return bounded.get(id);
}
