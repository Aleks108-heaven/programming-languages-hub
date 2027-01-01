def load_session(data)
  Marshal.load(data) # can rebuild almost any object
end
