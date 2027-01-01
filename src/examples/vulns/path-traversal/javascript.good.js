import { readFile, realpath } from "node:fs/promises";
import path from "node:path";

const UPLOADS = "/srv/uploads";

export async function readUpload(name) {
  const base = await realpath(UPLOADS);
  const file = await realpath(path.resolve(base, name)); // follows ".." and symlinks
  if (!file.startsWith(base + path.sep)) throw new Error("outside the uploads folder");
  return readFile(file);
}
