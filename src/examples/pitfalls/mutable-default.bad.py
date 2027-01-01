def add_tag(tag, tags=[]):        # the default list is created once, not per call
    tags.append(tag)
    return tags

print(add_tag("a"))               # ['a']
print(add_tag("b"))               # ['a', 'b']  <- state leaked between calls
