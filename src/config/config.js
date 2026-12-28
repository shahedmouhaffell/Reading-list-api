import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// 1. Read PORT from environment variables
const rawPort = process.env.PORT ?? "3000";

// 2. Convert PORT to a number
const port = Number(rawPort);

// 3. Validate PORT
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(
    `Invalid PORT value: ${rawPort}. PORT must be an integer between 1 and 65535.`,
  );
}

// 4. Define the default data file path
const defaultDataFile = fileURLToPath(
  new URL("../storage/books.json", import.meta.url),
);

// 5. Read DATA_FILE or use the default path
const dataFile = process.env.DATA_FILE
  ? resolve(process.env.DATA_FILE)
  : defaultDataFile;

// 6. Export application configuration
export const config = Object.freeze({
  port,
  dataFile,
});
