export class AppError extends Error {
  constructor(message, statusCode, code, details = null) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;

    if (details !== null) {
      this.details = details;
    }

    Error.captureStackTrace?.(this, this.constructor);
  }
}
