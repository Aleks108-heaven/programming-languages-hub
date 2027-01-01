import pickle

def load_session(data: bytes):
    return pickle.loads(data)  # can run any code the sender chose
