export class ApiError extends Error {
  constructor(status, body, message) {
    super(message ?? body?.message ?? `Request failed with ${status}`);
    this.status = status;
    this.body = body;
  }
}

async function request(url, options) {
  if (!navigator.onLine) throw new ApiError(0, null, "You are offline.");
  let response;
  try {
    response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError(0, null, "The network is unavailable.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, body);
  return body;
}

export function buildSyncPayload(mutation, state) {
  const changes = [];
  Object.entries(mutation.cards).forEach(([id, change]) => {
    const current = state.cards[id] ?? null;
    changes.push({
      type: "card",
      id,
      baseVersion: current?.version ?? change.before?.version ?? 0,
      base: change.before,
      data: current,
    });
  });
  Object.entries(mutation.columns).forEach(([id, change]) => {
    const current = state.columns.find((column) => column.id === id) ?? null;
    changes.push({
      type: "column",
      id,
      baseVersion: current?.version ?? change.before?.version ?? 0,
      base: change.before,
      data: current,
    });
  });
  return { mutationId: mutation.id, changes };
}

export function syncMutation(payload) {
  return request("/api/sync", { method: "POST", body: JSON.stringify(payload) });
}
