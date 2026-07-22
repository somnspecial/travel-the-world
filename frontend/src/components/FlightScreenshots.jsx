import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function FlightScreenshots({ tripId }) {
  const [options, setOptions] = useState([]);
  const [form, setForm] = useState({
    origin: "",
    destination: "",
    depart_date: "",
    return_date: "",
    price_usd: "",
    fare_class: "",
    airline_preference: "delta",
    notes: "",
  });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function refresh() {
    setOptions(await api.getFlightOptions(tripId));
  }

  useEffect(() => {
    refresh();
  }, [tripId]);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("screenshot", file);
      formData.append("trip_id", tripId);
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      await api.uploadFlightOption(formData);
      setFile(null);
      setForm({ ...form, notes: "" });
      refresh();
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    await api.deleteFlightOption(id);
    refresh();
  }

  return (
    <div style={{ marginTop: 14, borderTop: "1px solid #2a2a32", paddingTop: 14 }}>
      <form onSubmit={handleUpload} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} style={{ gridColumn: "1 / -1" }} />
        <input placeholder="Origin (ATL)" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} style={inputStyle} />
        <input placeholder="Destination (NRT)" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} style={inputStyle} />
        <input type="date" value={form.depart_date} onChange={(e) => setForm({ ...form, depart_date: e.target.value })} style={inputStyle} />
        <input type="date" value={form.return_date} onChange={(e) => setForm({ ...form, return_date: e.target.value })} style={inputStyle} />
        <input placeholder="Price USD" value={form.price_usd} onChange={(e) => setForm({ ...form, price_usd: e.target.value })} style={inputStyle} />
        <input placeholder="Fare class" value={form.fare_class} onChange={(e) => setForm({ ...form, fare_class: e.target.value })} style={inputStyle} />
        <select value={form.airline_preference} onChange={(e) => setForm({ ...form, airline_preference: e.target.value })} style={inputStyle}>
          <option value="delta">Delta</option>
          <option value="skymiles_redemption">SkyMiles redemption</option>
          <option value="other">Other</option>
        </select>
        <input placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={inputStyle} />
        <button type="submit" disabled={uploading} style={{ gridColumn: "1 / -1", padding: 8 }}>
          {uploading ? "Uploading..." : "Save flight option"}
        </button>
      </form>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {options.map((o) => (
          <div key={o.id} style={{ width: 180, border: "1px solid #2a2a32", borderRadius: 8, overflow: "hidden" }}>
            <img src={o.screenshot_path} alt="Flight screenshot" style={{ width: "100%", display: "block" }} />
            <div style={{ padding: 8, fontSize: 12 }}>
              <div>{o.origin} → {o.destination}</div>
              <div style={{ color: "#999" }}>{o.depart_date} – {o.return_date}</div>
              <div style={{ color: "#999" }}>{o.price_usd ? `$${o.price_usd}` : ""} {o.fare_class}</div>
              <div style={{ color: "#999" }}>{o.airline_preference}</div>
              <button onClick={() => handleDelete(o.id)} style={{ marginTop: 6, color: "#e24b4a", fontSize: 11 }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const inputStyle = { padding: 6, background: "#1a1a20", border: "1px solid #333", color: "#eee" };
