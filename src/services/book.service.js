import { readBooks, writeBooks } from "../storage/book.storage.js";

export async function createBook(bookData) {
  const books = await readBooks();

  const newId =
    books.length === 0 ? 1 : Math.max(...books.map((book) => book.id)) + 1;

  const now = new Date().toISOString();

  const newBook = {
    id: newId,
    ...bookData,
    createdAt: now,
    updatedAt: now,
  };

  books.push(newBook);

  await writeBooks(books);

  return newBook;
}

export async function getAllBooks(filters = {}) {
  let books = await readBooks();
  const {
    status,
    tag,
    search,
    sort = "createdAt",
    order = "desc",
    page = 1,
    limit = 10,
  } = filters;

  // Filter by status
  if (status) {
    books = books.filter((book) => book.status === status);
  }

  // Filter by tag
  if (tag) {
    books = books.filter((book) =>
      book.tags?.some((bookTag) => bookTag.toLowerCase() === tag.toLowerCase()),
    );
  }

  // Search by title or author
  if (search) {
    const searchTerm = search.toLowerCase();

    books = books.filter(
      (book) =>
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm),
    );
  }

  // Sorting
  books.sort((a, b) => {
    let valueA = a[sort];
    let valueB = b[sort];

    // Handle missing values, especially rating
    if (valueA === undefined && valueB === undefined) return 0;
    if (valueA === undefined) return 1;
    if (valueB === undefined) return -1;

    // Compare strings
    if (typeof valueA === "string") {
      valueA = valueA.toLowerCase();
      valueB = valueB.toLowerCase();
    }

    if (valueA < valueB) {
      return order === "asc" ? -1 : 1;
    }

    if (valueA > valueB) {
      return order === "asc" ? 1 : -1;
    }

    return 0;
  });

  // Pagination
  const total = books.length;

  const totalPages = Math.ceil(total / limit);

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedBooks = books.slice(startIndex, endIndex);

  return {
    count: paginatedBooks.length,
    total,
    page,
    limit,
    totalPages,
    books: paginatedBooks,
  };
}

export async function getBookById(id) {
  const books = await readBooks();

  const book = books.find((book) => book.id === id);

  return book;
}

export async function updateBookById(id, updates) {
  const books = await readBooks();

  const bookIndex = books.findIndex((book) => book.id === id);

  if (bookIndex === -1) {
    return null;
  }

  const updatedBook = {
    ...books[bookIndex],
    ...updates,
    id: books[bookIndex].id,
    createdAt: books[bookIndex].createdAt,
    updatedAt: new Date().toISOString(),
  };

  books[bookIndex] = updatedBook;

  await writeBooks(books);

  return updatedBook;
}

export async function deleteBookById(id) {
  const books = await readBooks();

  const bookIndex = books.findIndex((book) => book.id === id);

  if (bookIndex === -1) {
    return false;
  }

  books.splice(bookIndex, 1);

  await writeBooks(books);

  return true;
}
