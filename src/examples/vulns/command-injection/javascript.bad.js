import { execSync } from "node:child_process";

export function countLines(filename) {
  return execSync(`wc -l ${filename}`, { encoding: "utf8" });
}
