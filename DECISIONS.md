# Technical Decisions

This document describes the main technical decisions made during the development of the Reading List API.

## 1. Native Node.js HTTP Module

**Decision:** Use Node.js native `http` module instead of a framework such as Express.

**Reason:**

- Understand how HTTP servers work internally.
- Practice handling requests, responses, and routing.
- Strengthen knowledge of Node.js core modules.

## 2. ES Modules

**Decision:** Use JavaScript ES Modules (ESM).

**Reason:**

- Use modern JavaScript module syntax.
- Organize the application into separate modules.
- Improve code maintainability through clear imports and exports.

## 3. Layered Architecture

**Decision:** Separate the application into multiple layers.

**Structure:**

- **Routes:** Match incoming requests to the correct handlers.
- **Handlers:** Process HTTP requests and responses.
- **Services:** Contain business logic.
- **Storage:** Handle reading and writing JSON data.
- **Validators:** Validate incoming data.
- **Utils:** Provide reusable helper functions.
- **Errors:** Handle application errors consistently.
- **Config:** Manage environment-based configuration.

**Reason:**

This separation makes the application easier to understand, test, maintain, and extend.

## 4. JSON File Storage

**Decision:** Use a JSON file instead of a database.

**Reason:**

- Keep the project focused on Node.js fundamentals.
- Practice asynchronous file operations using `fs/promises`.
- Avoid introducing database setup and dependencies.

**Trade-off:**

JSON file storage is suitable for this educational project, but it is not designed for concurrent production workloads or large datasets.

## 5. Centralized Error Handling

**Decision:** Use a custom `AppError` class and a shared error handler.

**Reason:**

- Keep error responses consistent.
- Separate expected application errors from unexpected server errors.
- Avoid exposing internal error details to API clients.

## 6. Built-in Testing

**Decision:** Use Node.js built-in test runner (`node:test`) and `assert/strict`.

**Reason:**

- Practice testing without relying on external testing frameworks.
- Use tools included with Node.js.
- Verify API behavior through HTTP requests.

## 7. Environment Configuration

**Decision:** Use environment variables for server configuration.

**Variables:**

- `PORT`: Defines the server port.
- `DATA_FILE`: Defines the JSON storage file path.

**Reason:**

This allows the application to run with different configurations without changing source code.

## 8. Graceful Shutdown

**Decision:** Handle `SIGINT` and `SIGTERM` signals.

**Reason:**

Allow the HTTP server to stop accepting new connections and close gracefully when the process is asked to terminate.
