import {
  getAllBooksHandler,
  createBookHandler,
  getBookByIdHandler,
  updateBookHandler,
  deleteBookHandler,
} from "../handlers/book.handler.js";

import { sendResponse } from "../utils/send-response.js";

export async function bookRouter(req, res, url) {
  // Static route: /books
  if (url.pathname === "/books") {
    if (req.method === "GET") {
      await getAllBooksHandler(req, res, url);
      return true;
    }

    if (req.method === "POST") {
      await createBookHandler(req, res);
      return true;
    }

    sendResponse(res, 405, {
      error: {
        code: "METHOD_NOT_ALLOWED",
        message: "Method not allowed",
      },
    });

    return true;
  }

  // Dynamic route: /books/:id
  const segments = url.pathname.split("/");
  const bookId = segments[2];

  if (segments.length === 3 && segments[1] === "books" && bookId) {
    if (req.method === "GET") {
      await getBookByIdHandler(req, res, bookId);
      return true;
    }

    if (req.method === "PATCH") {
      await updateBookHandler(req, res, bookId);
      return true;
    }

    if (req.method === "DELETE") {
      await deleteBookHandler(req, res, bookId);
      return true;
    }

    sendResponse(res, 405, {
      error: {
        code: "METHOD_NOT_ALLOWED",
        message: "Method not allowed",
      },
    });

    return true;
  }

  // Route not found
  return false;
}
