import { readFile, writeFile } from "node:fs/promises";
import { config } from "../config/config.js";

// Read all books from JSON file
export async function readBooks() {
  const data = await readFile(config.dataFile, "utf-8");

  return JSON.parse(data);
}

// Save books to JSON file
export async function writeBooks(books) {
  const data = JSON.stringify(books, null, 2);

  await writeFile(config.dataFile, data);
}
