const BASE = import.meta.env.VITE_API_BASE || "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (res.status === 401) throw new Error("UNAUTHENTICATED");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  login: (password) => request("/auth/login", { method: "POST", body: JSON.stringify({ password }) }),
  logout: () => request("/auth/logout", { method: "POST" }),

  getCountries: () => request("/countries"),
  updateCountry: (isoNumeric, patch) =>
    request(`/countries/${isoNumeric}`, { method: "PATCH", body: JSON.stringify(patch) }),
  getCountryStats: () => request("/countries/stats/summary"),

  getTrips: () => request("/trips"),
  createTrip: (payload) => request("/trips", { method: "POST", body: JSON.stringify(payload) }),
  updateTrip: (id, patch) => request(`/trips/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  deleteTrip: (id) => request(`/trips/${id}`, { method: "DELETE" }),

  getFlightOptions: (tripId) => request(`/flight-options/trip/${tripId}`),
  deleteFlightOption: (id) => request(`/flight-options/${id}`, { method: "DELETE" }),
  uploadFlightOption: async (formData) => {
    const res = await fetch(`${BASE}/flight-options`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  },
};
