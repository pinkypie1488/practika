const TOKEN_KEY = "sp-admin-token";

export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "Ошибка запроса");
    error.status = res.status;
    throw error;
  }
  return data;
}

export async function apiLogin(password) {
  const data = await request("/api/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  setToken(data.token);
  return data.token;
}

export async function apiLogout() {
  try {
    await request("/api/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  } finally {
    setToken("");
  }
}

export async function apiCheck() {
  return request("/api/auth", {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
}

export async function apiGetContent() {
  return request("/api/content");
}

export async function apiSaveContent(content) {
  return request("/api/content", {
    method: "PUT",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(content),
  });
}

export async function apiGetRequests() {
  return request("/api/requests", {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
}

export async function apiDeleteRequest(id) {
  return request(`/api/requests/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
}

export async function apiSendRequest(payload) {
  return request("/api/requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/* ---------- Appointments ---------- */

export async function apiCreateAppointment(payload) {
  return request("/api/appointments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiGetAppointments() {
  return request("/api/appointments", {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
}

export async function apiUpdateAppointment(id, payload) {
  return request(`/api/appointments/${id}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteAppointment(id) {
  return request(`/api/appointments/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
}

/* ---------- Chat ---------- */

export async function apiCreateChatThread(payload) {
  return request("/api/chat/threads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiGetChatThread(id, token) {
  const headers = {};
  if (token) headers["X-Chat-Token"] = token;
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  return request(`/api/chat/threads/${encodeURIComponent(id)}`, { headers });
}

export async function apiSendChatMessage(id, token, text) {
  const headers = {};
  if (token) headers["X-Chat-Token"] = token;
  return request(`/api/chat/threads/${encodeURIComponent(id)}/messages`, {
    method: "POST",
    headers,
    body: JSON.stringify({ text }),
  });
}

export async function apiGetChatThreads() {
  return request("/api/chat/threads", {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
}

export async function apiReplyChatThread(id, text) {
  return request(`/api/chat/threads/${encodeURIComponent(id)}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ text }),
  });
}

export async function apiUpdateChatThread(id, payload) {
  return request(`/api/chat/threads/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteChatThread(id) {
  return request(`/api/chat/threads/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
}
