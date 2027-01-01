UPLOADS = "/srv/uploads"

def read_upload(name)
  base = File.realpath(UPLOADS)
  file = File.realpath(name, base) # follows ".." and symlinks
  raise ArgumentError, "outside the uploads folder" unless file.start_with?(base + "/")

  File.binread(file)
end
