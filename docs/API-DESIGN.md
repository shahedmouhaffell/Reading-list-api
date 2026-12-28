# API Design

## 1. Overview

The Reading List API is a RESTful API built using Node.js native HTTP module. It allows clients to manage a collection of books through standard HTTP methods.

**Base URL:**

```text
http://localhost:3000
```

## 2. Resource: Book

Each book contains the following properties:

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | Number | Generated | Unique book identifier |
| `title` | String | Yes | Book title |
| `author` | String | Yes | Book author |
| `status` | String | Yes | Reading status |
| `rating` | Number | No | Rating from 1 to 5 |
| `tags` | Array of strings | No | Book categories or tags |
| `createdAt` | String | Generated | Creation timestamp |
| `updatedAt` | String | Generated | Last update timestamp |

### Allowed Status Values

- `planned`
- `reading`
- `completed`

## 3. API Endpoints

### 3.1 Create a Book

**POST** `/books`

Creates a new book.

Request Body:

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "status": "planned",
  "rating": 5,
  "tags": ["programming", "software"]
}
```

Success Response: `201 Created`

The response contains the created book, including its generated ID and timestamps.

### 3.2 Get All Books

**GET** `/books`

Returns a list of books.

Success Response: `200 OK`

#### Query Parameters

| Parameter | Description | Allowed Values |
|---|---|---|
| `status` | Filter by reading status | `planned`, `reading`, `completed` |
| `tag` | Filter by tag | Any tag string |
| `search` | Search by title or author | Search text |
| `sort` | Sort results | `createdAt`, `title`, `rating` |
| `order` | Sort direction | `asc`, `desc` |
| `page` | Page number | Positive integer |
| `limit` | Results per page | Positive integer |

Example:

```text
GET /books?status=reading&sort=title&order=asc&page=1&limit=10
```

Response Structure:

```json
{
  "count": 2,
  "total": 2,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "books": []
}
```

- `count`: Number of books in the current page.
- `total`: Total number of books matching the filters.
- `page`: Current page.
- `limit`: Maximum number of books per page.
- `totalPages`: Total number of available pages.
- `books`: Array of books in the current page.

### 3.3 Get a Book by ID

**GET** `/books/:id`

Returns a specific book by its ID.

Success Response: `200 OK`

If the book does not exist, the API returns `404 Not Found`.

### 3.4 Update a Book

**PATCH** `/books/:id`

Updates one or more fields of an existing book.

Request Body Example:

```json
{
  "status": "completed",
  "rating": 5
}
```

Success Response: `200 OK`

Only the provided fields are updated. The original `id` and `createdAt` values remain unchanged, while `updatedAt` is refreshed.

### 3.5 Delete a Book

**DELETE** `/books/:id`

Deletes a book by its ID.

Success Response: `204 No Content`

If the book does not exist, the API returns `404 Not Found`.

## 4. Validation Rules

The API validates incoming request data.

- `title` must be a non-empty string.
- `author` must be a non-empty string.
- `status` must be one of the allowed values.
- `rating`, when provided, must be an integer between 1 and 5.
- `tags`, when provided, must be an array of strings.
- Update requests must contain at least one valid field.
- Unknown fields are not allowed in update requests.
- IDs must be valid positive integers.
- Pagination values must be valid positive integers.
- Invalid JSON request bodies are rejected.

## 5. Error Handling

All error responses follow a consistent structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid book data",
    "details": []
  }
}
```

The `details` property is included when additional validation information is available.

### HTTP Status Codes

| Status Code | Meaning |
|---|---|
| `200 OK` | Request completed successfully |
| `201 Created` | Resource created successfully |
| `204 No Content` | Resource deleted successfully |
| `400 Bad Request` | Invalid request data or parameters |
| `404 Not Found` | Resource or route not found |
| `405 Method Not Allowed` | HTTP method not supported for the route |
| `500 Internal Server Error` | Unexpected server error |

## 6. Data Storage

Book records are stored in a JSON file.

The storage layer is responsible for reading and writing book data, while the service layer handles business logic.

The API uses asynchronous file operations through Node.js `fs/promises`.

