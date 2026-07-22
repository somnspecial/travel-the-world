const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

const { requireAuth } = require("./auth");
const authRoutes = require("./routes/auth");
const countryRoutes = require("./routes/countries");
const tripRoutes = require("./routes/trips");
const flightOptionRoutes = require("./routes/flightOptions");

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Uploaded flight screenshots, served statically. Auth-gated like everything else.
const UPLOAD_DIR = path.join(__dirname, "..", "..", "data", "screenshots");

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);

app.use("/uploads", requireAuth, express.static(UPLOAD_DIR));
app.use("/api/countries", requireAuth, countryRoutes);
app.use("/api/trips", requireAuth, tripRoutes);
app.use("/api/flight-options", requireAuth, flightOptionRoutes);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Server error" });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API listening on :${port}`));
