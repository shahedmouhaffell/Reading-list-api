import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function startTestServer() {
  const tempDir = await mkdtemp(join(tmpdir(), "reading-list-test-"));
  const dataFile = join(tempDir, "books.json");

  await writeFile(dataFile, "[]", "utf-8");

  const originalDataFile = process.env.DATA_FILE;
  process.env.DATA_FILE = dataFile;

  let createApp;

  try {
    const appModule = await import("../../src/app.js");
    createApp = appModule.createApp;
  } finally {
    if (originalDataFile === undefined) {
      delete process.env.DATA_FILE;
    } else {
      process.env.DATA_FILE = originalDataFile;
    }
  }

  const server = createApp();

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();

  return {
    server,
    dataFile,
    baseUrl: `http://127.0.0.1:${address.port}`,

    async close() {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });

      await rm(tempDir, { recursive: true, force: true });
    },
  };
}
