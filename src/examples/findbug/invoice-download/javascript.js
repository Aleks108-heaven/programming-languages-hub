import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const INVOICES = "/srv/invoices";
const MAX_SIZE = 5_000_000;

// [show]
export async function readInvoice(userId, name) {
  if (!name.endsWith(".pdf")) throw new Error("only PDF files");
  const folder = path.join(INVOICES, String(userId));
  const file = path.join(folder, name); // [bug]
  const info = await stat(file);
  if (info.size > MAX_SIZE) throw new Error("file too large");
  return readFile(file);
}
// [/show]
