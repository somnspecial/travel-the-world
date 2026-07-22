import React, { useEffect, useState } from "react";
import { api } from "../api";
import FlightScreenshots from "./FlightScreenshots.jsx";

export default function TripsPage({ countries }) {
  const [trips, setTrips] = useState([]);
  const [name, setName] = useState("");
  const [selectedCountryIds, setSelectedCountryIds] = useState([]);
  const [openTripId, setOpenTripId] = useState(null);

  async function refresh() {
    setTrips(await api.getTrips());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await api.createTrip({ name, country_ids: selectedCountryIds });
    setName("");
    setSelectedCountryIds([]);
    refresh();
  }

  async function handlePromote(trip) {
    await api.updateTrip(trip.id, { status: "confirmed" });
    refresh();
  }

  async function handleDelete(trip) {
    await api.deleteTrip(trip.id);
    refresh();
  }

  return (
    <div style={{ padding: 24, color: "#eee" }}>
      <h2>Draft trips</h2>

      <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 420, marginBottom: 24 }}>
        <input
          placeholder="Trip name (e.g. Southeast Asia loop)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: 8, background: "#1a1a20", border: "1px solid #333", color: "#eee" }}
        />
        <select
          multiple
          value={selectedCountryIds}
          onChange={(e) =>
            setSelectedCountryIds(Array.from(e.target.selectedOptions, (o) => Number(o.value)))
          }
          style={{ padding: 8, background: "#1a1a20", border: "1px solid #333", color: "#eee", height: 120 }}
        >
          {countries.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button type="submit" style={{ padding: 8 }}>Create draft trip</button>
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {trips.map((trip) => (
          <div key={trip.id} style={{ border: "1px solid #2a2a32", borderRadius: 10, padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>{trip.name}</strong>{" "}
                <span style={{ fontSize: 12, color: trip.status === "confirmed" ? "#5DCAA5" : "#F0997B" }}>
                  {trip.status}
                </span>
                <div style={{ fontSize: 12, color: "#999" }}>
                  {trip.countries.map((c) => c.name).join(", ") || "No countries linked"}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setOpenTripId(openTripId === trip.id ? null : trip.id)}>
                  {openTripId === trip.id ? "Hide flights" : "Flight screenshots"}
                </button>
                {trip.status === "draft" && (
                  <button onClick={() => handlePromote(trip)}>Promote to confirmed</button>
                )}
                <button onClick={() => handleDelete(trip)} style={{ color: "#e24b4a" }}>Delete</button>
              </div>
            </div>
            {openTripId === trip.id && <FlightScreenshots tripId={trip.id} />}
          </div>
        ))}
      </div>
    </div>
  );
}
