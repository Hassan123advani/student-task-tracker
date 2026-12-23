/** No route matched the request. */
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
}

/** Last stop for errors. Express recognises it by its four parameters. */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  // Log the details for us, but never send internals to the client.
  console.error(`${req.method} ${req.originalUrl} failed:`, err);
  res.status(500).json({ message: "Something went wrong on the server. Please try again." });
}
