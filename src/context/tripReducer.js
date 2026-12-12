const HISTORY_LIMIT = 50;

export const initialState = {
  status: "loading",
  trip: { title: "", budget: 0 },
  columns: [],
  cards: {},
  past: [],
  future: [],
  queue: [],
};

function snapshot(state) {
  return { trip: state.trip, columns: state.columns, cards: state.cards };
}

function diffById(before, after) {
  const changes = {};
  const ids = new Set([...Object.keys(before), ...Object.keys(after)]);
  ids.forEach((id) => {
    if (before[id] !== after[id]) {
      changes[id] = { before: before[id] ?? null, after: after[id] ?? null };
    }
  });
  return changes;
}

function byId(columns) {
  return Object.fromEntries(columns.map((column) => [column.id, column]));
}

function buildMutation(state, next, meta) {
  const cards = diffById(state.cards, next.cards);
  const columns = diffById(byId(state.columns), byId(next.columns));
  if (Object.keys(cards).length === 0 && Object.keys(columns).length === 0) return null;
  return { id: meta.id, at: meta.at, cards, columns };
}

function commit(state, next, meta) {
  const mutation = buildMutation(state, next, meta);
  const tripChanged = next.trip !== state.trip;
  if (!mutation && !tripChanged) return state;
  return {
    ...state,
    ...next,
    past: [...state.past, snapshot(state)].slice(-HISTORY_LIMIT),
    future: [],
    queue: mutation ? [...state.queue, mutation] : state.queue,
  };
}

function travel(state, target, past, future, meta) {
  const mutation = buildMutation(state, target, meta);
  return {
    ...state,
    ...target,
    past,
    future,
    queue: mutation ? [...state.queue, mutation] : state.queue,
  };
}

function updateColumn(columns, columnId, changes, at) {
  return columns.map((column) =>
    column.id === columnId ? { ...column, ...changes, lastModifiedAt: at } : column,
  );
}

function moveCard(state, { cardId, toColumnId, toIndex }, at) {
  const card = state.cards[cardId];
  const from = state.columns.find((column) => column.cardIds.includes(cardId));
  if (!card || !from) return null;
  const fromIndex = from.cardIds.indexOf(cardId);
  if (from.id === toColumnId && (toIndex === fromIndex || toIndex === fromIndex + 1)) return null;

  const columns = state.columns.map((column) => {
    let cardIds = column.cardIds;
    if (column.id === from.id) cardIds = cardIds.filter((id) => id !== cardId);
    if (column.id === toColumnId) {
      const insertAt = column.id === from.id && toIndex > fromIndex ? toIndex - 1 : toIndex;
      cardIds = [...cardIds];
      cardIds.splice(Math.max(0, Math.min(insertAt, cardIds.length)), 0, cardId);
    }
    if (cardIds === column.cardIds) return column;
    return { ...column, cardIds, lastModifiedAt: at };
  });
  const cards =
    card.columnId === toColumnId
      ? state.cards
      : { ...state.cards, [cardId]: { ...card, columnId: toColumnId, lastModifiedAt: at } };
  return { trip: state.trip, columns, cards };
}

function applyEntities(state, entities) {
  const cards = { ...state.cards };
  let columns = [...state.columns];
  Object.entries(entities.cards ?? {}).forEach(([id, value]) => {
    if (value) cards[id] = value;
    else delete cards[id];
  });
  Object.entries(entities.columns ?? {}).forEach(([id, value]) => {
    const exists = columns.some((column) => column.id === id);
    if (!value) columns = columns.filter((column) => column.id !== id);
    else if (exists) columns = columns.map((column) => (column.id === id ? value : column));
    else columns = [...columns, value];
  });
  return { cards, columns };
}

function placeCardInColumn(columns, cardId, columnId) {
  return columns.map((column) => {
    const has = column.cardIds.includes(cardId);
    if (column.id === columnId && !has) return { ...column, cardIds: [...column.cardIds, cardId] };
    if (column.id !== columnId && has) {
      return { ...column, cardIds: column.cardIds.filter((id) => id !== cardId) };
    }
    return column;
  });
}

function pickBefore(changes) {
  return Object.fromEntries(Object.entries(changes).map(([id, change]) => [id, change.before]));
}

function isStepBefore(step, mutation) {
  const stepColumns = byId(step.columns);
  return (
    Object.entries(mutation.cards).every(
      ([id, change]) => (step.cards[id] ?? null) === change.before,
    ) &&
    Object.entries(mutation.columns).every(
      ([id, change]) => (stepColumns[id] ?? null) === change.before,
    )
  );
}

function setVersions(state, versions) {
  const cards = { ...state.cards };
  Object.entries(versions.cards ?? {}).forEach(([id, version]) => {
    if (cards[id]) cards[id] = { ...cards[id], version };
  });
  const columns = state.columns.map((column) =>
    versions.columns?.[column.id] ? { ...column, version: versions.columns[column.id] } : column,
  );
  return { cards, columns };
}

export function tripReducer(state, action) {
  const { type, payload, meta } = action;
  switch (type) {
    case "HYDRATE":
      return { ...initialState, ...payload, status: "ready", past: [], future: [] };

    case "REPLACE_TRIP":
      return { ...state, ...payload, past: [], future: [], queue: [] };

    case "ADD_COLUMN":
      return commit(
        state,
        { ...snapshot(state), columns: [...state.columns, payload.column] },
        meta,
      );

    case "RENAME_COLUMN":
      return commit(
        state,
        {
          ...snapshot(state),
          columns: updateColumn(state.columns, payload.columnId, { title: payload.title }, meta.at),
        },
        meta,
      );

    case "ARCHIVE_COLUMN":
      return commit(
        state,
        {
          ...snapshot(state),
          columns: updateColumn(
            state.columns,
            payload.columnId,
            { archived: payload.archived },
            meta.at,
          ),
        },
        meta,
      );

    case "ADD_CARD": {
      const card = { ...payload.card, columnId: payload.columnId };
      return commit(
        state,
        {
          trip: state.trip,
          cards: { ...state.cards, [card.id]: card },
          columns: state.columns.map((column) =>
            column.id === payload.columnId
              ? { ...column, cardIds: [...column.cardIds, card.id], lastModifiedAt: meta.at }
              : column,
          ),
        },
        meta,
      );
    }

    case "UPDATE_CARD": {
      const card = state.cards[payload.cardId];
      if (!card) return state;
      return commit(
        state,
        {
          ...snapshot(state),
          cards: {
            ...state.cards,
            [card.id]: { ...card, ...payload.changes, lastModifiedAt: meta.at },
          },
        },
        meta,
      );
    }

    case "DELETE_CARD": {
      const cards = { ...state.cards };
      delete cards[payload.cardId];
      return commit(
        state,
        {
          trip: state.trip,
          cards,
          columns: state.columns.map((column) =>
            column.cardIds.includes(payload.cardId)
              ? {
                  ...column,
                  cardIds: column.cardIds.filter((id) => id !== payload.cardId),
                  lastModifiedAt: meta.at,
                }
              : column,
          ),
        },
        meta,
      );
    }

    case "MOVE_CARD": {
      const next = moveCard(state, payload, meta.at);
      return next ? commit(state, next, meta) : state;
    }

    case "SET_BUDGET":
      return commit(
        state,
        { ...snapshot(state), trip: { ...state.trip, budget: payload.budget } },
        meta,
      );

    case "UNDO": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return travel(
        state,
        previous,
        state.past.slice(0, -1),
        [snapshot(state), ...state.future],
        meta,
      );
    }

    case "REDO": {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return travel(state, next, [...state.past, snapshot(state)], rest, meta);
    }

    case "SYNC_SUCCESS":
      return {
        ...state,
        ...setVersions(state, payload.versions),
        queue: state.queue.filter((mutation) => mutation.id !== payload.mutationId),
      };

    case "ROLLBACK": {
      const mutation = state.queue.find((item) => item.id === payload.mutationId);
      if (!mutation) return state;
      const lastStep = state.past[state.past.length - 1];
      const dropStep = Boolean(lastStep) && isStepBefore(lastStep, mutation);
      return {
        ...state,
        ...applyEntities(state, {
          cards: pickBefore(mutation.cards),
          columns: pickBefore(mutation.columns),
        }),
        past: dropStep ? state.past.slice(0, -1) : state.past,
        queue: state.queue.filter((item) => item.id !== mutation.id),
      };
    }

    case "KEEP_LOCAL": {
      const { conflict } = payload;
      const versions = {
        [conflict.type === "card" ? "cards" : "columns"]: {
          [conflict.id]: conflict.server.version,
        },
      };
      return { ...state, ...setVersions(state, versions) };
    }

    case "USE_SERVER": {
      const { conflict, mutationId } = payload;
      const isCard = conflict.type === "card";
      let next = applyEntities(state, {
        [isCard ? "cards" : "columns"]: { [conflict.id]: conflict.server },
      });
      if (isCard)
        next = {
          ...next,
          columns: placeCardInColumn(next.columns, conflict.id, conflict.server.columnId),
        };
      const queue = state.queue
        .map((mutation) => {
          if (mutation.id !== mutationId) return mutation;
          const key = isCard ? "cards" : "columns";
          const rest = { ...mutation[key] };
          delete rest[conflict.id];
          return { ...mutation, [key]: rest };
        })
        .filter(
          (mutation) =>
            Object.keys(mutation.cards).length + Object.keys(mutation.columns).length > 0,
        );
      return { ...state, ...next, queue };
    }

    default:
      return state;
  }
}
