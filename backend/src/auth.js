const jwt = require("jsonwebtoken");

const COOKIE_NAME = "ttg_session";

function issueSession(res) {
  const token = jwt.sign({ ok: true }, process.env.JWT_SECRET, { expiresIn: "30d" });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

function requireAuth(req, res, next) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Not authenticated" });
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Session expired" });
  }
}

module.exports = { issueSession, requireAuth, COOKIE_NAME };
