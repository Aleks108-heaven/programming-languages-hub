def add_tag(tag, tags=None):
    if tags is None:
        tags = []                 # a fresh list on every call
    tags.append(tag)
    return tags

print(add_tag("a"))               # ['a']
print(add_tag("b"))               # ['b']
