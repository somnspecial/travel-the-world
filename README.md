# Travel the Globe

Phase 1 (private, single-user) build: a spinnable 3D globe country tracker, draft trip
planner, and flight-screenshot log. Runs entirely on your own VPS via Docker Compose.

## Stack
- **Frontend**: React + Vite, globe rendered with `react-globe.gl` (Three.js)
- **Backend**: Node.js + Express, REST API
- **Database**: PostgreSQL
- **Storage**: flight screenshots saved to a Docker volume, served by the API
- **Auth**: single shared password (env var), issues a JWT cookie — good enough for
  one user; swap for real multi-user auth later if this grows into a public app
- **Reverse proxy**: nginx (serves the built frontend + proxies `/api` to the backend)

## Local / VPS setup

1. Copy the env template and fill in your own values:
   ```bash
   cp .env.example .env
   ```
   Set `APP_PASSWORD` (the one password you'll log in with), `JWT_SECRET` (any long
   random string), and `POSTGRES_PASSWORD`.

2. Build and start everything:
   ```bash
   docker compose up -d --build
   ```

3. Seed the country list (run once, after the backend container is up):
   ```bash
   docker compose exec backend node scripts/seed-countries.js
   ```

4. Visit `http://YOUR_VPS_IP` (or your domain once DNS + certbot are set up).

## Adding HTTPS on your VPS
Once a domain points at your VPS, run certbot against the nginx container (see
`nginx/nginx.conf` comments) or put Hostinger's own SSL in front of it — either works,
this stack doesn't care which.

## Project layout
```
backend/     Express API + Postgres migrations + country seed script
frontend/    React app: globe view, trip planner, flight screenshot log
nginx/       Reverse proxy config
data/        Mounted volume for uploaded flight screenshots (gitignored)
```

## Data model
- `countries` — one row per country (seeded from the `world-countries` npm package),
  joined to the globe by ISO numeric code (`ccn3`), which matches the `id` field in the
  world-atlas TopoJSON used for the globe boundaries. Tracks status: `not_yet`,
  `draft`, `visited`.
- `trips` — draft or confirmed. A draft trip groups candidate countries + notes; once
  booked, mark it confirmed.
- `trip_countries` — join table, which countries belong to which trip.
- `flight_options` — screenshots + route/date/price/fare/airline-preference metadata,
  attached to a trip.

## Roadmap
- **Phase 1 (this repo)**: private single-user tool, exactly as scoped above.
- **Phase 2**: refine based on real use — better trip-to-itinerary promotion flow,
  richer country stats (continents visited, % of world, etc).
- **Phase 3**: only if it's genuinely useful beyond you — multi-user accounts,
  crowdsourced data, generalized branding, app store packaging.
