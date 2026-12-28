# Reading List API

A RESTful API built with **Node.js native HTTP module** to manage a personal reading list. This project was developed as part of the Rehabiter Backend Internship.

## Features

- Create, retrieve, update, and delete books.
- Filter books by reading status and tags.
- Search books by title or author.
- Sort books by title, rating, or creation date.
- Paginate book results.
- Validate request data and handle errors consistently.
- Store book data in a JSON file.
- Support environment-based configuration.
- Handle graceful server shutdown.

## Technologies

- Node.js
- Native HTTP module
- JavaScript (ES Modules)
- File System (`node:fs/promises`)
- Node.js built-in test runner (`node:test`)

## Project Structure

```text
src/
├── config/
├── errors/
├── handlers/
├── routes/
├── services/
├── storage/
├── utils/
├── validators/
├── app.js
└── server.js

tests/
├── helpers/
└── books.server.js

docs/
└── API-DESIGN.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/shahedmouhaffell/Reading-list-api.git
```

Navigate to the project directory:

```bash
cd Reading-list-api
```

Install dependencies:

```bash
npm install
```

## Configuration

The API supports the following environment variables:

| Variable    | Description                   | Default                  |
| ----------- | ----------------------------- | ------------------------ |
| `PORT`      | Server port                   | `3000`                   |
| `DATA_FILE` | Path to the JSON storage file | `src/storage/books.json` |

## Running the API

Start the server:

```bash
npm start
```

The server will run at:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint     | Description           |
| ------ | ------------ | --------------------- |
| POST   | `/books`     | Create a book         |
| GET    | `/books`     | Retrieve all books    |
| GET    | `/books/:id` | Retrieve a book by ID |
| PATCH  | `/books/:id` | Update a book         |
| DELETE | `/books/:id` | Delete a book         |

### Query Parameters

The `GET /books` endpoint supports:

| Parameter | Description                                    |
| --------- | ---------------------------------------------- |
| `status`  | Filter by `planned`, `reading`, or `completed` |
| `tag`     | Filter by tag                                  |
| `search`  | Search by title or author                      |
| `sort`    | Sort by `createdAt`, `title`, or `rating`      |
| `order`   | `asc` or `desc`                                |
| `page`    | Page number                                    |
| `limit`   | Number of results per page                     |

Example:

```text
GET /books?status=reading&sort=title&order=asc&page=1&limit=10
```

## Book Data Structure

```json
{
  "id": 1,
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "status": "reading",
  "rating": 5,
  "tags": ["programming", "software"],
  "createdAt": "2026-12-27T10:00:00.000Z",
  "updatedAt": "2026-12-27T10:00:00.000Z"
}
```

## Error Handling

The API uses a consistent error response structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid book data",
    "details": []
  }
}
```

## Running Tests

Run the automated test suite:

```bash
npm test
```

The project uses Node.js's built-in test runner.

## License

This project was developed for educational purposes as part of the Rehabiter Backend Internship.
