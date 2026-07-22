import React, { useEffect, useState } from "react";
import { api } from "../api";

const STATUS_OPTIONS = [
  { value: "not_yet", label: "Not yet" },
  { value: "draft", label: "Draft trip" },
  { value: "visited", label: "Visited" },
];

export default function CountryPanel({ country, onClose, onUpdated }) {
  const [status, setStatus] = useState(country.status);
  const [notes, setNotes] = useState(country.notes || "");
  const [visitedDate, setVisitedDate] = useState(country.visited_date || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStatus(country.status);
    setNotes(country.notes || "");
    setVisitedDate(country.visited_date || "");
  }, [country]);

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await api.updateCountry(country.iso_numeric, {
        status,
        notes,
        visited_date: visitedDate || null,
      });
      onUpdated(updated);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 16,
        right: 16,
        width: 280,
        background: "#15151b",
        border: "1px solid #2a2a32",
        borderRadius: 10,
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>{country.name}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#888", cursor: "pointer" }}>
          ✕
        </button>
      </div>

      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <label style={{ fontSize: 12, color: "#999" }}>
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ width: "100%", padding: 6, marginTop: 4, background: "#1a1a20", color: "#eee", border: "1px solid #333" }}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        {status === "visited" && (
          <label style={{ fontSize: 12, color: "#999" }}>
            Visited date
            <input
              type="date"
              value={visitedDate}
              onChange={(e) => setVisitedDate(e.target.value)}
              style={{ width: "100%", padding: 6, marginTop: 4, background: "#1a1a20", color: "#eee", border: "1px solid #333" }}
            />
          </label>
        )}

        <label style={{ fontSize: 12, color: "#999" }}>
          Notes
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            style={{ width: "100%", padding: 6, marginTop: 4, background: "#1a1a20", color: "#eee", border: "1px solid #333" }}
          />
        </label>

        <button onClick={handleSave} disabled={saving} style={{ padding: 8 }}>
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
