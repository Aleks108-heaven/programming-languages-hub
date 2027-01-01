import { readFile } from "node:fs/promises";

try {
  console.log(await readFile("config.txt", "utf8"));
} catch (err) {
  if ((err as NodeJS.ErrnoException).code === "ENOENT") {
    console.log("config.txt not found");
  } else {
    throw err;
  }
}
