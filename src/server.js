import { config } from "./config/config.js";
import { createApp } from "./app.js";

const server = createApp();

server.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});

function gracefulShutdown() {
  console.log("\nShutting down server...");

  server.close(() => {
    console.log("Server closed successfully.");
    process.exit(0);
  });
}

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);
