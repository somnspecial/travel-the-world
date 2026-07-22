const express = require("express");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const { pool } = require("../db");

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, "..", "..", "..", "data", "screenshots");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Only image uploads allowed"));
    cb(null, true);
  },
});

// List flight options for a trip
router.get("/trip/:tripId", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM flight_options WHERE trip_id = $1 ORDER BY created_at DESC",
    [req.params.tripId]
  );
  res.json(rows);
});

// Upload a new flight screenshot + metadata
router.post("/", upload.single("screenshot"), async (req, res) => {
  const { trip_id, origin, destination, depart_date, return_date, price_usd, fare_class, airline_preference, notes } = req.body;
  if (!trip_id || !req.file) {
    return res.status(400).json({ error: "trip_id and screenshot file are required" });
  }
  const { rows } = await pool.query(
    `INSERT INTO flight_options
      (trip_id, screenshot_path, origin, destination, depart_date, return_date, price_usd, fare_class, airline_preference, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      trip_id,
      `/uploads/${req.file.filename}`,
      origin || null,
      destination || null,
      depart_date || null,
      return_date || null,
      price_usd || null,
      fare_class || null,
      airline_preference || "other",
      notes || null,
    ]
  );
  res.status(201).json(rows[0]);
});

router.delete("/:id", async (req, res) => {
  await pool.query("DELETE FROM flight_options WHERE id = $1", [req.params.id]);
  res.status(204).end();
});

module.exports = router;
