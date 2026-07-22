const express = require("express");
const { issueSession, COOKIE_NAME } = require("../auth");

const router = express.Router();

router.post("/login", (req, res) => {
  const { password } = req.body;
  if (!password || password !== process.env.APP_PASSWORD) {
    return res.status(401).json({ error: "Incorrect password" });
  }
  issueSession(res);
  res.json({ ok: true });
});

router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
});

module.exports = router;
