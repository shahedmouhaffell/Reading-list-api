const ALLOWED_STATUSES = ["planned", "reading", "completed"];

export function validateBook(data) {
  const errors = [];

  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    errors.push({
      field: "body",
      message: "Request body must be a JSON object",
    });

    return errors;
  }

  // 1. Validate title
  if (typeof data.title !== "string" || data.title.trim() === "") {
    errors.push({
      field: "title",
      message: "title is required",
    });
  }

  // 2. Validate author
  if (typeof data.author !== "string" || data.author.trim() === "") {
    errors.push({
      field: "author",
      message: "author is required",
    });
  }

  // 3. Validate status
  if (!ALLOWED_STATUSES.includes(data.status)) {
    errors.push({
      field: "status",
      message: "status must be planned, reading, or completed",
    });
  }

  // 4. Validate rating (optional)
  if (
    data.rating !== undefined &&
    (typeof data.rating !== "number" ||
      !Number.isInteger(data.rating) ||
      data.rating < 1 ||
      data.rating > 5)
  ) {
    errors.push({
      field: "rating",
      message: "rating must be an integer between 1 and 5",
    });
  }

  // 5. Validate tags
  if (
    data.tags !== undefined &&
    (!Array.isArray(data.tags) ||
      !data.tags.every((tag) => typeof tag === "string"))
  ) {
    errors.push({
      field: "tags",
      message: "tags must be an array of strings",
    });
  }

  return errors;
}

export function validateBookUpdate(data) {
  const errors = [];

  // Request body must be an object
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    errors.push({
      field: "body",
      message: "Request body must be a JSON object",
    });

    return errors;
  }

  // At least one field must be provided
  const allowedFields = ["title", "author", "status", "rating", "tags"];

  const providedFields = Object.keys(data);

  if (providedFields.length === 0) {
    errors.push({
      field: "body",
      message: "At least one field must be provided",
    });

    return errors;
  }

  // Reject unknown fields
  for (const field of providedFields) {
    if (!allowedFields.includes(field)) {
      errors.push({
        field,
        message: `${field} is not allowed`,
      });
    }
  }

  // Validate title if provided
  if (
    data.title !== undefined &&
    (typeof data.title !== "string" || data.title.trim() === "")
  ) {
    errors.push({
      field: "title",
      message: "title must be a non-empty string",
    });
  }

  // Validate author if provided
  if (
    data.author !== undefined &&
    (typeof data.author !== "string" || data.author.trim() === "")
  ) {
    errors.push({
      field: "author",
      message: "author must be a non-empty string",
    });
  }

  // Validate status if provided
  if (data.status !== undefined && !ALLOWED_STATUSES.includes(data.status)) {
    errors.push({
      field: "status",
      message: "status must be planned, reading, or completed",
    });
  }

  // Validate rating if provided
  if (
    data.rating !== undefined &&
    (typeof data.rating !== "number" ||
      !Number.isInteger(data.rating) ||
      data.rating < 1 ||
      data.rating > 5)
  ) {
    errors.push({
      field: "rating",
      message: "rating must be an integer between 1 and 5",
    });
  }

  // Validate tags if provided
  if (
    data.tags !== undefined &&
    (!Array.isArray(data.tags) ||
      !data.tags.every((tag) => typeof tag === "string"))
  ) {
    errors.push({
      field: "tags",
      message: "tags must be an array of strings",
    });
  }

  return errors;
}
