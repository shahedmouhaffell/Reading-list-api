export function sendResponse(res, statusCode, data = null) {
  res.statusCode = statusCode;

  if (statusCode === 204 || data === null) {
    res.end();
    return;
  }

  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}
