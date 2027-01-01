import { readFile } from "node:fs/promises";

const UPLOADS = "/srv/uploads";

export function readUpload(name) {
  return readFile(`${UPLOADS}/${name}`);
}
