import { execFileSync } from "node:child_process";

export function countLines(filename) {
  // execFile starts the program directly: no shell reads the arguments
  return execFileSync("wc", ["-l", "--", filename], { encoding: "utf8", timeout: 5000 });
}
