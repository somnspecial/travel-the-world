import React, { useEffect, useState } from "react";
import { api } from "./api";
import Login from "./components/Login.jsx";
import Globe from "./components/Globe.jsx";
import CountryPanel from "./components/CountryPanel.jsx";
import TripsPage from "./components/TripsPage.jsx";

export default function App() {
  const [authed, setAuthed] = useState(null); // null = unknown yet
  const [view, setView] = useState("globe");
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [stats, setStats] = useState(null);

  async function loadCountries() {
    try {
      const data = await api.getCountries();
      setCountries(data);
      setStats(await api.getCountryStats());
      setAuthed(true);
    } catch (err) {
      if (err.message === "UNAUTHENTICATED") setAuthed(false);
    }
  }

  useEffect(() => {
    loadCountries();
  }, []);

  function handleCountryUpdated(updated) {
    setCountries((prev) => prev.map((c) => (c.iso_numeric === updated.iso_numeric ? updated : c)));
    setSelectedCountry(updated);
  }

  if (authed === false) return <Login onSuccess={loadCountries} />;
  if (authed === null) return <div style={{ padding: 24, color: "#eee" }}>Loading...</div>;

  const visitedCount = stats?.byStatus.find((s) => s.status === "visited")?.count || 0;
  const total = stats?.total || 0;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid #222" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
          <h1 style={{ fontSize: 18, margin: 0 }}>Travel the Globe</h1>
          <span style={{ fontSize: 13, color: "#999" }}>
            {visitedCount} / {total} countries visited
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setView("globe")} style={{ fontWeight: view === "globe" ? 700 : 400 }}>Globe</button>
          <button onClick={() => setView("trips")} style={{ fontWeight: view === "trips" ? 700 : 400 }}>Trips</button>
          <button onClick={() => api.logout().then(() => setAuthed(false))}>Log out</button>
        </div>
      </div>

      {view === "globe" && (
        <div style={{ position: "relative" }}>
          <Globe countriesData={countries} onSelectCountry={setSelectedCountry} />
          {selectedCountry && (
            <CountryPanel
              country={selectedCountry}
              onClose={() => setSelectedCountry(null)}
              onUpdated={handleCountryUpdated}
            />
          )}
        </div>
      )}

      {view === "trips" && <TripsPage countries={countries} />}
    </div>
  );
}
