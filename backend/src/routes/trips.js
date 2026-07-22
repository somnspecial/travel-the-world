const express = require("express");
const { pool } = require("../db");

const router = express.Router();

// List trips with their linked countries
router.get("/", async (req, res) => {
  const { rows: trips } = await pool.query(
    "SELECT * FROM trips ORDER BY created_at DESC"
  );
  const { rows: links } = await pool.query(`
    SELECT tc.trip_id, c.id, c.name, c.iso_numeric
    FROM trip_countries tc
    JOIN countries c ON c.id = tc.country_id
  `);
  const byTrip = {};
  for (const link of links) {
    if (!byTrip[link.trip_id]) byTrip[link.trip_id] = [];
    byTrip[link.trip_id].push({ id: link.id, name: link.name, iso_numeric: link.iso_numeric });
  }
  res.json(trips.map((t) => ({ ...t, countries: byTrip[t.id] || [] })));
});

// Create a draft trip
router.post("/", async (req, res) => {
  const { name, start_date, end_date, notes, country_ids } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO trips (name, start_date, end_date, notes) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, start_date || null, end_date || null, notes || null]
    );
    const trip = rows[0];
    for (const countryId of country_ids || []) {
      await client.query(
        "INSERT INTO trip_countries (trip_id, country_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [trip.id, countryId]
      );
    }
    await client.query("COMMIT");
    res.status(201).json(trip);
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: "Failed to create trip" });
  } finally {
    client.release();
  }
});

// Update a trip (e.g. promote draft -> confirmed)
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, status, start_date, end_date, notes } = req.body;
  const allowedStatus = ["draft", "confirmed"];
  if (status && !allowedStatus.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }
  const { rows } = await pool.query(
    `UPDATE trips
     SET name = COALESCE($2, name),
         status = COALESCE($3, status),
         start_date = COALESCE($4, start_date),
         end_date = COALESCE($5, end_date),
         notes = COALESCE($6, notes),
         updated_at = now()
     WHERE id = $1
     RETURNING *`,
    [id, name || null, status || null, start_date || null, end_date || null, notes ?? null]
  );
  if (rows.length === 0) return res.status(404).json({ error: "Trip not found" });
  res.json(rows[0]);
});

router.delete("/:id", async (req, res) => {
  await pool.query("DELETE FROM trips WHERE id = $1", [req.params.id]);
  res.status(204).end();
});

module.exports = router;
