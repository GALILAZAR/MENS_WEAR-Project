import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "menswear-development-secret-change-in-production";

// Verifies the Bearer token and attaches req.user
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required." });
  }

  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token. Please log in again." });
  }
}
