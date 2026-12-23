// The only file that talks to the network. It calls our Express API, never Firebase.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function request(path = "", { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}/api/items${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || "Something went wrong. Please try again.");
    error.status = response.status;
    error.fields = data?.errors;
    throw error;
  }
  return data;
}

export const getItems = () => request();
export const createItem = (item) => request("", { method: "POST", body: item });
export const updateItem = (id, item) => request(`/${id}`, { method: "PUT", body: item });
export const setItemStatus = (id, status) => request(`/${id}`, { method: "PATCH", body: { status } });
export const deleteItem = (id) => request(`/${id}`, { method: "DELETE" });
