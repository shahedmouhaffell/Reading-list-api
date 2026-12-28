import { sendResponse } from "../utils/send-response.js";

export function errorHandler(error, res) {
  const statusCode = error.statusCode || 500;

  // Log only unexpected server errors
  if (statusCode >= 500) {
    console.error(error);
  }

  sendResponse(res, statusCode, {
    error: {
      code: error.code || "INTERNAL_SERVER_ERROR",
      message: statusCode >= 500 ? "Internal server error" : error.message,
      ...(error.details && {
        details: error.details,
      }),
    },
  });
}
