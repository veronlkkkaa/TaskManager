const jsonHeaders = { "Content-Type": "application/json" };

async function req(path, options = {}) {
    const res = await fetch(path, options);
    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `${res.status} ${res.statusText}`);
    }
    if (res.status === 204) return null;
    return res.json();
}

export const TasksAPI = {
    list: () => req("/tasks"),
    create: (payload) =>
        req("/tasks", { method: "POST", headers: jsonHeaders, body: JSON.stringify(payload) }),
    get: (id) => req(`/tasks/${id}`),
    patch: (id, payload) =>
        req(`/tasks/${id}`, { method: "PATCH", headers: jsonHeaders, body: JSON.stringify(payload) }),
    remove: (id) => req(`/tasks/${id}`, { method: "DELETE" }),
};

export const UsersAPI = {
    list: () => req("/users"),
    create: (payload) =>
        req("/users", { method: "POST", headers: jsonHeaders, body: JSON.stringify(payload) }),
};
