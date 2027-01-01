from functools import lru_cache

# Leak: the cache grows forever and keeps every product in memory
_cache = {}

def get_product(product_id):
    if product_id not in _cache:
        _cache[product_id] = fetch_product(product_id)
    return _cache[product_id]

# Fix: bound the cache; the least recently used entry is dropped
@lru_cache(maxsize=1000)
def get_product_bounded(product_id):
    return fetch_product(product_id)
