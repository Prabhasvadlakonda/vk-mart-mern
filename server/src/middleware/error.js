export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(error, req, res, _next) {
  let status = error.status || 500;
  let message = error.message || "Something went wrong.";

  if (error.name === "ValidationError") {
    status = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  if (error.name === "CastError") {
    status = 400;
    message = "Invalid identifier supplied.";
  }

  if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyValue || {})[0] || "value";
    message = `That ${field} is already in use.`;
  }

  if (status >= 500) {
    console.error("💥", error);
  }

  res.status(status).json({ message });
}
