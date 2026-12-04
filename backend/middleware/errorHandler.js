export function errorHandler(err, req, res, next) {
  void next;

  const status =
    typeof err.status === "number" && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

  console.error(
    `[${new Date().toISOString()}] ${req.method} ${req.path}`,
    err,
  );

  res.status(status).json({
    error:
      status === 500
        ? "An unexpected server error occurred."
        : err.message || "Request failed.",
  });
}

