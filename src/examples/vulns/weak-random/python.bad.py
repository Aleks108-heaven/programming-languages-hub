import random
import string

def reset_token():
    # predictable: the generator's state can be worked out from its output
    return "".join(random.choices(string.ascii_letters, k=32))
