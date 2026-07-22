const express = require("express");
const { pool } = require("../db");

const router = express.Router();

// List all countries (for the globe view + tracker list)
router.get("/", async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, iso_numeric, iso2, iso3, name, region, status, visited_date, notes FROM countries ORDER BY name"
  );
  res.json(rows);
});

// Update a single country's status/notes/visited_date
router.patch("/:isoNumeric", async (req, res) => {
  const { isoNumeric } = req.params;
  const { status, notes, visited_date } = req.body;

  const allowedStatus = ["not_yet", "draft", "visited"];
  if (status && !allowedStatus.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const { rows } = await pool.query(
    `UPDATE countries
     SET status = COALESCE($2, status),
         notes = COALESCE($3, notes),
         visited_date = COALESCE($4, visited_date),
         updated_at = now()
     WHERE iso_numeric = $1
     RETURNING *`,
    [isoNumeric, status || null, notes ?? null, visited_date || null]
  );

  if (rows.length === 0) return res.status(404).json({ error: "Country not found" });
  res.json(rows[0]);
});

// Quick summary stats for a dashboard header
router.get("/stats/summary", async (req, res) => {
  const { rows } = await pool.query(
    `SELECT status, COUNT(*)::int AS count FROM countries GROUP BY status`
  );
  const total = await pool.query("SELECT COUNT(*)::int AS count FROM countries");
  res.json({ byStatus: rows, total: total.rows[0].count });
});

module.exports = router;
