import { http, HttpResponse, delay } from "msw";
import { mockSettings } from "./settings";

const serverRecords = new Map();
const remotelyEdited = new Set();

function makeRemoteEdit(change) {
  const stored = serverRecords.get(change.id)?.data ?? change.base ?? change.data;
  const version = change.baseVersion + 1;
  const lastModifiedAt = new Date().toISOString();
  if (change.type === "card") {
    return {
      ...stored,
      title: `${stored.title} (edited on phone)`,
      cost: Math.round(stored.cost * 1.15),
      duration: stored.duration + 30,
      version,
      lastModifiedAt,
    };
  }
  return { ...stored, title: `${stored.title} (edited on phone)`, version, lastModifiedAt };
}

function findConflict(changes) {
  const candidates = changes.filter((change) => change.data);
  const ordered = [
    ...candidates.filter((change) => change.type === "card"),
    ...candidates.filter((change) => change.type === "column"),
  ];
  for (const change of ordered) {
    const key = `${change.type}:${change.id}`;
    const stored = serverRecords.get(change.id);
    if (!remotelyEdited.has(key)) {
      const server = makeRemoteEdit(change);
      remotelyEdited.add(key);
      serverRecords.set(change.id, { type: change.type, version: server.version, data: server });
      return { type: change.type, id: change.id, local: change.data, server };
    }
    if (stored && change.baseVersion < stored.version) {
      return { type: change.type, id: change.id, local: change.data, server: stored.data };
    }
  }
  return null;
}

function applyLastWriteWins(changes) {
  const versions = { cards: {}, columns: {} };
  changes.forEach((change) => {
    const stored = serverRecords.get(change.id);
    if (!change.data) {
      serverRecords.delete(change.id);
      return;
    }
    const version = Math.max(stored?.version ?? 0, change.baseVersion) + 1;
    serverRecords.set(change.id, { type: change.type, version, data: { ...change.data, version } });
    versions[change.type === "card" ? "cards" : "columns"][change.id] = version;
  });
  return versions;
}

export const handlers = [
  http.post("/api/sync", async ({ request }) => {
    await delay(mockSettings.latency);
    if (mockSettings.mode === "offline") return HttpResponse.error();
    if (mockSettings.mode === "error500") {
      return HttpResponse.json(
        { message: "The server could not save this change." },
        { status: 500 },
      );
    }
    const { changes } = await request.json();
    if (mockSettings.mode === "conflict409") {
      const conflict = findConflict(changes);
      if (conflict) {
        return HttpResponse.json({ message: "Version mismatch", conflict }, { status: 409 });
      }
    }
    return HttpResponse.json({ versions: applyLastWriteWins(changes) });
  }),
];
