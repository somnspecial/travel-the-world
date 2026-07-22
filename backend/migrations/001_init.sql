CREATE TYPE country_status AS ENUM ('not_yet', 'draft', 'visited');
CREATE TYPE trip_status AS ENUM ('draft', 'confirmed');

CREATE TABLE countries (
  id SERIAL PRIMARY KEY,
  iso_numeric VARCHAR(3) UNIQUE NOT NULL, -- matches world-atlas TopoJSON `id`
  iso2 VARCHAR(2),
  iso3 VARCHAR(3),
  name TEXT NOT NULL,
  region TEXT,
  status country_status NOT NULL DEFAULT 'not_yet',
  visited_date DATE,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE trips (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  status trip_status NOT NULL DEFAULT 'draft',
  start_date DATE,
  end_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE trip_countries (
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  country_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
  PRIMARY KEY (trip_id, country_id)
);

CREATE TABLE flight_options (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  screenshot_path TEXT NOT NULL,
  origin TEXT,
  destination TEXT,
  depart_date DATE,
  return_date DATE,
  price_usd NUMERIC(10, 2),
  fare_class TEXT,
  airline_preference TEXT CHECK (airline_preference IN ('delta', 'skymiles_redemption', 'other')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_countries_status ON countries(status);
CREATE INDEX idx_flight_options_trip ON flight_options(trip_id);
