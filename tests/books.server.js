import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startTestServer } from "./helpers/test-server.js";
import { writeFile } from "node:fs/promises";

let testServer;

before(async () => {
  testServer = await startTestServer();
});

after(async () => {
  await testServer.close();
});

test("POST /books should create a new book", async () => {
  const bookData = {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt",
    status: "reading",
    rating: 5,
    tags: ["programming", "software"],
  };

  const response = await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bookData),
  });

  const result = await response.json();

  // Check HTTP status
  assert.equal(response.status, 201);

  // Check response message
  assert.equal(result.message, "Book created successfully");

  // Check created book
  assert.equal(result.book.id, 1);
  assert.equal(result.book.title, bookData.title);
  assert.equal(result.book.author, bookData.author);
  assert.equal(result.book.status, bookData.status);
  assert.equal(result.book.rating, bookData.rating);

  // Check timestamps
  assert.ok(result.book.createdAt);
  assert.ok(result.book.updatedAt);

  console.log("POST /books test passed!");
});

//GET

test("GET /books should return all books", async () => {
  const response = await fetch(`${testServer.baseUrl}/books`);

  const result = await response.json();

  // Check HTTP status
  assert.equal(response.status, 200);

  // Check response metadata
  assert.equal(result.count, 1);
  assert.equal(result.total, 1);
  assert.equal(result.page, 1);

  // Check books array
  assert.equal(result.books.length, 1);

  // Check book data
  assert.equal(result.books[0].title, "The Pragmatic Programmer");
  assert.equal(result.books[0].author, "Andrew Hunt");

  console.log("GET /books test passed!");
});

test("GET /books/:id should return a specific book", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/1`);

  const result = await response.json();

  // Check HTTP status
  assert.equal(response.status, 200);

  // Check book data
  assert.equal(result.book.id, 1);
  assert.equal(result.book.title, "The Pragmatic Programmer");
  assert.equal(result.book.author, "Andrew Hunt");

  console.log("GET /books/:id test passed!");
});

//patch

test("PATCH /books/:id should update a book", async () => {
  const updates = {
    title: "The Pragmatic Programmer - Updated",
    status: "completed",
    rating: 4,
  };

  const response = await fetch(`${testServer.baseUrl}/books/1`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });

  const result = await response.json();

  // Check HTTP status
  assert.equal(response.status, 200);

  // Check updated fields
  assert.equal(result.book.title, updates.title);
  assert.equal(result.book.status, updates.status);
  assert.equal(result.book.rating, updates.rating);

  // Check unchanged fields
  assert.equal(result.book.author, "Andrew Hunt");

  // Check updated timestamp
  assert.ok(result.book.updatedAt);

  console.log("PATCH /books/:id test passed!");
});

//delete

test("DELETE /books/:id should delete an existing book", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/1`, {
    method: "DELETE",
  });

  // DELETE should return 204 No Content
  assert.equal(response.status, 204);

  // Verify that the book no longer exists
  const getResponse = await fetch(`${testServer.baseUrl}/books/1`);

  assert.equal(getResponse.status, 404);

  console.log("DELETE /books/:id test passed!");
});

//404

test("GET /books/:id should return 404 for a non-existing book", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/999`);

  const result = await response.json();

  assert.equal(response.status, 404);
  assert.equal(result.error.code, "BOOK_NOT_FOUND");

  console.log("GET missing book test passed!");
});

test("GET /books/:id should return 400 for an invalid ID", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/abc`);

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_ID");

  console.log("GET invalid book ID test passed!");
});

test("POST /books should return 400 for invalid book data", async () => {
  const invalidBook = {
    title: "",
    author: "Andrew Hunt",
    status: "reading",
  };

  const response = await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(invalidBook),
  });

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "VALIDATION_ERROR");
  assert.ok(result.error.details);

  console.log("POST invalid book test passed!");
});

test("POST /books should return 400 for malformed JSON", async () => {
  const response = await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: '{"title":"Clean Code","author":}',
  });

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_JSON");

  console.log("POST malformed JSON test passed!");
});

test("GET /books should filter books by status", async () => {
  // Create first book
  await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: "Clean Code",
      author: "Robert C. Martin",
      status: "planned",
    }),
  });

  // Create second book
  await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: "The Pragmatic Programmer",
      author: "Andrew Hunt",
      status: "reading",
    }),
  });

  // Filter books by status
  const response = await fetch(`${testServer.baseUrl}/books?status=reading`);

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 1);
  assert.equal(result.books[0].title, "The Pragmatic Programmer");
  assert.equal(result.books[0].status, "reading");

  console.log("GET /books filtering test passed!");
});

test("GET /books should support pagination", async () => {
  // Create a third book
  await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: "You Don't Know JS",
      author: "Kyle Simpson",
      status: "planned",
    }),
  });

  // Request the first page with 2 books
  const response = await fetch(`${testServer.baseUrl}/books?page=1&limit=2`);

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 3);
  assert.equal(result.page, 1);
  assert.equal(result.limit, 2);
  assert.equal(result.count, 2);
  assert.equal(result.totalPages, 2);
  assert.equal(result.books.length, 2);

  console.log("GET /books pagination test passed!");
});

test("GET /books should return the second page", async () => {
  const response = await fetch(
    `${testServer.baseUrl}/books?page=2&limit=2&sort=title&order=asc`,
  );

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 3);
  assert.equal(result.page, 2);
  assert.equal(result.limit, 2);
  assert.equal(result.count, 1);
  assert.equal(result.books.length, 1);
  assert.equal(result.books[0].title, "You Don't Know JS");

  console.log("GET /books second page test passed!");
});

test("GET /books should sort books by title in ascending order", async () => {
  const response = await fetch(
    `${testServer.baseUrl}/books?sort=title&order=asc`,
  );

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 3);

  assert.deepEqual(
    result.books.map((book) => book.title),
    ["Clean Code", "The Pragmatic Programmer", "You Don't Know JS"],
  );

  console.log("GET /books sorting test passed!");
});

test("GET /books should sort books by title in descending order", async () => {
  const response = await fetch(
    `${testServer.baseUrl}/books?sort=title&order=desc`,
  );

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 3);

  assert.deepEqual(
    result.books.map((book) => book.title),
    ["You Don't Know JS", "The Pragmatic Programmer", "Clean Code"],
  );

  console.log("GET /books descending sorting test passed!");
});

test("GET /books should filter books by tag", async () => {
  // Create a book with programming tag
  await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: "Node.js Design Patterns",
      author: "Mario Casciaro",
      status: "planned",
      tags: ["programming", "nodejs"],
    }),
  });

  // Create another book with javascript tag
  await fetch(`${testServer.baseUrl}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: "Eloquent JavaScript",
      author: "Marijn Haverbeke",
      status: "planned",
      tags: ["javascript"],
    }),
  });

  // Filter by programming tag
  const response = await fetch(`${testServer.baseUrl}/books?tag=programming`);

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 1);
  assert.equal(result.books[0].title, "Node.js Design Patterns");

  console.log("GET /books tag filtering test passed!");
});

test("GET /books should search by author", async () => {
  const response = await fetch(
    `${testServer.baseUrl}/books?search=Mario%20Casciaro`,
  );

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 1);
  assert.equal(result.books[0].author, "Mario Casciaro");
  assert.equal(result.books[0].title, "Node.js Design Patterns");

  console.log("GET /books search by author test passed!");
});

test("GET /books should search by title", async () => {
  const response = await fetch(`${testServer.baseUrl}/books?search=Node.js`);

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 1);
  assert.equal(result.books[0].title, "Node.js Design Patterns");

  console.log("GET /books search by title test passed!");
});

test("GET /books search should be case-insensitive", async () => {
  const response = await fetch(`${testServer.baseUrl}/books?search=node.js`);

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.total, 1);
  assert.equal(result.books[0].title, "Node.js Design Patterns");

  console.log("GET /books case-insensitive search test passed!");
});

test("GET /books should reject an invalid status", async () => {
  const response = await fetch(`${testServer.baseUrl}/books?status=unknown`);

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_STATUS");

  console.log("GET /books invalid status test passed!");
});

test("GET /books should reject an invalid sort field", async () => {
  const response = await fetch(`${testServer.baseUrl}/books?sort=author`);

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_SORT");

  console.log("GET /books invalid sort test passed!");
});

test("GET /books should reject an invalid order", async () => {
  const response = await fetch(`${testServer.baseUrl}/books?order=random`);

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_ORDER");

  console.log("GET /books invalid order test passed!");
});

// 22. Invalid Page
test("GET /books should reject an invalid page", async () => {
  const response = await fetch(`${testServer.baseUrl}/books?page=0`);

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_PAGE");

  console.log("GET /books invalid page test passed!");
});

// 23. Invalid Limit
test("GET /books should reject an invalid limit", async () => {
  const response = await fetch(`${testServer.baseUrl}/books?limit=101`);

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_LIMIT");

  console.log("GET /books invalid limit test passed!");
});

// 24. PATCH Invalid Data
test("PATCH /books/:id should reject invalid data", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/2`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      rating: 10,
    }),
  });

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "VALIDATION_ERROR");

  console.log("PATCH invalid data test passed!");
});

// 25. PATCH Malformed JSON
test("PATCH /books/:id should reject malformed JSON", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/2`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: '{"rating":}',
  });

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.code, "INVALID_JSON");

  console.log("PATCH malformed JSON test passed!");
});

// 26. Method Not Allowed
test("PUT /books/:id should return 405", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/2`, {
    method: "PUT",
  });

  const result = await response.json();

  assert.equal(response.status, 405);
  assert.equal(result.error.code, "METHOD_NOT_ALLOWED");

  console.log("PUT method not allowed test passed!");
});

// 27. Route Not Found
test("GET unknown route should return 404", async () => {
  const response = await fetch(`${testServer.baseUrl}/unknown`);

  const result = await response.json();

  assert.equal(response.status, 404);
  assert.equal(result.error.code, "NOT_FOUND");

  console.log("GET unknown route test passed!");
});

// 28. DELETE Missing Book
test("DELETE /books/:id should return 404 for a missing book", async () => {
  const response = await fetch(`${testServer.baseUrl}/books/999`, {
    method: "DELETE",
  });

  const result = await response.json();

  assert.equal(response.status, 404);
  assert.equal(result.error.code, "BOOK_NOT_FOUND");

  console.log("DELETE missing book test passed!");
});

test("GET /books should return 500 for a storage error", async () => {
  // Corrupt the temporary JSON file
  await writeFile(testServer.dataFile, "{ invalid JSON", "utf-8");

  const response = await fetch(`${testServer.baseUrl}/books`);

  const result = await response.json();

  assert.equal(response.status, 500);
  assert.equal(result.error.code, "INTERNAL_SERVER_ERROR");
  assert.equal(result.error.message, "Internal server error");

  console.log("GET /books storage error test passed!");
});
