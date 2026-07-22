import React, { useState } from "react";
import { api } from "../api";

export default function Login({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.login(password);
      onSuccess();
    } catch (err) {
      setError("Incorrect password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12, width: 260 }}>
        <h2 style={{ margin: 0 }}>Travel the Globe</h2>
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #444", background: "#1a1a20", color: "#eee" }}
          autoFocus
        />
        {error && <div style={{ color: "#e24b4a", fontSize: 13 }}>{error}</div>}
        <button type="submit" disabled={loading} style={{ padding: 8, borderRadius: 6 }}>
          {loading ? "Checking..." : "Enter"}
        </button>
      </form>
    </div>
  );
}
