import http from "node:http";
import { bookRouter } from "./routes/book.routes.js";
import { sendResponse } from "./utils/send-response.js";
import { errorHandler } from "./errors/error-handler.js";

export function createApp() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);

      res.setHeader("Content-Type", "application/json");

      const handled = await bookRouter(req, res, url);

      if (!handled) {
        sendResponse(res, 404, {
          error: {
            code: "NOT_FOUND",
            message: "Route not found",
          },
        });
      }
    } catch (error) {
      if (!res.headersSent) {
        errorHandler(error, res);
      } else if (!res.writableEnded) {
        res.destroy();
      }
    }
  });
}
