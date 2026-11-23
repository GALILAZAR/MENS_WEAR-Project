// Global error handler — catches anything passed to next(err)
// NOTE: Express requires all 4 params (err, req, res, next) to recognise this as an error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}`, err.message);
  res.status(500).json({ error: "Internal server error. Please try again." });
}

