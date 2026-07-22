// Seeds the countries table from the `world-countries` package.
// Safe to re-run: uses ON CONFLICT to skip rows that already exist.
const countries = require("world-countries");
const { pool } = require("../src/db");

async function seed() {
  let inserted = 0;
  for (const c of countries) {
    if (!c.ccn3) continue; // skip entries without an ISO numeric code (can't join to globe data)
    await pool.query(
      `INSERT INTO countries (iso_numeric, iso2, iso3, name, region)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (iso_numeric) DO NOTHING`,
      [c.ccn3, c.cca2, c.cca3, c.name.common, c.region]
    );
    inserted += 1;
  }
  console.log(`Seed complete. Processed ${inserted} countries.`);
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
