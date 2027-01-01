UPLOADS = "/srv/uploads"

def read_upload(name)
  File.binread(File.join(UPLOADS, name))
end
