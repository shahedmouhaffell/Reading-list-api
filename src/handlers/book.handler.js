import {
  validateBook,
  validateBookUpdate,
} from "../validators/book.validator.js";

import {
  createBook,
  getAllBooks,
  getBookById,
  updateBookById,
  deleteBookById,
} from "../services/book.service.js";

import { readBody } from "../utils/read-body.js";
import { sendResponse } from "../utils/send-response.js";
import { AppError } from "../utils/app-error.js";
import { errorHandler } from "../errors/error-handler.js";

// Validate book ID
// function validateId(id) {
//   const bookId = Number(id);

//   if (!Number.isInteger(bookId) || bookId < 1) {
//     sendResponse(null, 400);
//     return null;
//   }

//   return bookId;
// }

// GET /books

export async function getAllBooksHandler(req, res, url) {
  try {
    const filters = {
      status: url.searchParams.get("status"),
      tag: url.searchParams.get("tag"),
      search: url.searchParams.get("search"),
      sort: url.searchParams.get("sort") || "createdAt",
      order: url.searchParams.get("order") || "desc",
      page: Number(url.searchParams.get("page") || 1),
      limit: Number(url.searchParams.get("limit") || 10),
    };

    const allowedStatuses = ["planned", "reading", "completed"];
    const allowedSortFields = ["createdAt", "title", "rating"];
    const allowedOrders = ["asc", "desc"];

    if (filters.status && !allowedStatuses.includes(filters.status)) {
      throw new AppError(
        "status must be planned, reading, or completed",
        400,
        "INVALID_STATUS",
      );
    }

    if (!allowedSortFields.includes(filters.sort)) {
      throw new AppError(
        "sort must be createdAt, title, or rating",
        400,
        "INVALID_SORT",
      );
    }

    if (!allowedOrders.includes(filters.order)) {
      throw new AppError("order must be asc or desc", 400, "INVALID_ORDER");
    }

    if (!Number.isInteger(filters.page) || filters.page < 1) {
      throw new AppError(
        "page must be a positive integer",
        400,
        "INVALID_PAGE",
      );
    }

    if (
      !Number.isInteger(filters.limit) ||
      filters.limit < 1 ||
      filters.limit > 100
    ) {
      throw new AppError(
        "limit must be an integer between 1 and 100",
        400,
        "INVALID_LIMIT",
      );
    }

    const result = await getAllBooks(filters);

    return sendResponse(res, 200, result);
  } catch (error) {
    return errorHandler(error, res);
  }
}

// POST /books

export async function createBookHandler(req, res) {
  try {
    let bookData;

    try {
      bookData = await readBody(req);
    } catch {
      throw new AppError(
        "Request body must contain valid JSON",
        400,
        "INVALID_JSON",
      );
    }

    const errors = validateBook(bookData);

    if (errors.length > 0) {
      throw new AppError(
        "Request validation failed",
        400,
        "VALIDATION_ERROR",
        errors,
      );
    }

    const newBook = await createBook(bookData);

    return sendResponse(res, 201, {
      message: "Book created successfully",
      book: newBook,
    });
  } catch (error) {
    return errorHandler(error, res);
  }
}

// GET /books/:id

export async function getBookByIdHandler(req, res, id) {
  try {
    const bookId = Number(id);

    if (!Number.isInteger(bookId) || bookId < 1) {
      throw new AppError(
        "Book ID must be a positive integer",
        400,
        "INVALID_ID",
      );
    }

    const book = await getBookById(bookId);

    if (!book) {
      throw new AppError("Book not found", 404, "BOOK_NOT_FOUND");
    }

    return sendResponse(res, 200, { book });
  } catch (error) {
    return errorHandler(error, res);
  }
}

// PATCH /books/:id

export async function updateBookHandler(req, res, id) {
  try {
    const bookId = Number(id);

    if (!Number.isInteger(bookId) || bookId < 1) {
      throw new AppError(
        "Book ID must be a positive integer",
        400,
        "INVALID_ID",
      );
    }

    let updates;

    try {
      updates = await readBody(req);
    } catch {
      throw new AppError(
        "Request body must contain valid JSON",
        400,
        "INVALID_JSON",
      );
    }

    const errors = validateBookUpdate(updates);

    if (errors.length > 0) {
      throw new AppError(
        "Request validation failed",
        400,
        "VALIDATION_ERROR",
        errors,
      );
    }

    const updatedBook = await updateBookById(bookId, updates);

    if (!updatedBook) {
      throw new AppError("Book not found", 404, "BOOK_NOT_FOUND");
    }

    return sendResponse(res, 200, {
      message: "Book updated successfully",
      book: updatedBook,
    });
  } catch (error) {
    return errorHandler(error, res);
  }
}

// DELETE /books/:id

export async function deleteBookHandler(req, res, id) {
  try {
    const bookId = Number(id);

    if (!Number.isInteger(bookId) || bookId < 1) {
      throw new AppError(
        "Book ID must be a positive integer",
        400,
        "INVALID_ID",
      );
    }

    const deleted = await deleteBookById(bookId);

    if (!deleted) {
      throw new AppError("Book not found", 404, "BOOK_NOT_FOUND");
    }

    return sendResponse(res, 204);
  } catch (error) {
    return errorHandler(error, res);
  }
}
