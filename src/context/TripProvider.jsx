import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { TripContext } from "./TripContext";
import { tripReducer, initialState } from "./tripReducer";
import { loadTrip, saveTrip } from "../services/storage";
import { buildSyncPayload, syncMutation } from "../services/api";
import { createSampleTrip, createSeedTrip } from "../data/sampleTrip";
import { createId, nowIso, SYNC_DEBOUNCE_MS, SYNC_INTERVAL_MS } from "../utils/helpers";

function withMeta(type, payload) {
  return { type, payload, meta: { id: createId(), at: nowIso() } };
}

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [conflict, setConflict] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [announcement, setAnnouncement] = useState("");
  const stateRef = useRef(state);
  const busyRef = useRef(false);
  const conflictRef = useRef(null);

  useEffect(() => {
    stateRef.current = state;
    conflictRef.current = conflict;
  }, [state, conflict]);

  const notify = useCallback((message, tone = "info") => {
    const id = createId();
    setToasts((current) => [...current, { id, message, tone }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const announce = useCallback((message) => {
    setAnnouncement(message);
  }, []);

  const flush = useCallback(async () => {
    const current = stateRef.current;
    if (busyRef.current || conflictRef.current || current.status !== "ready") return;
    if (current.queue.length === 0) return;
    const mutation = current.queue[0];
    busyRef.current = true;
    setSyncing(true);
    try {
      const result = await syncMutation(buildSyncPayload(mutation, current));
      setOnline(true);
      dispatch({
        type: "SYNC_SUCCESS",
        payload: { mutationId: mutation.id, versions: result.versions },
      });
    } catch (error) {
      if (error.status === 409) {
        setConflict({ mutationId: mutation.id, ...error.body.conflict });
      } else if (error.status === 500) {
        dispatch({ type: "ROLLBACK", payload: { mutationId: mutation.id } });
        notify("The server couldn't save your last change, so it was undone.", "error");
      } else {
        setOnline(false);
      }
    } finally {
      busyRef.current = false;
      setSyncing(false);
    }
  }, [notify]);

  useEffect(() => {
    let cancelled = false;
    loadTrip().then((saved) => {
      if (cancelled) return;
      dispatch({ type: "HYDRATE", payload: saved ?? { ...createSampleTrip(), queue: [] } });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.status !== "ready") return;
    saveTrip({ trip: state.trip, columns: state.columns, cards: state.cards, queue: state.queue });
  }, [state.status, state.trip, state.columns, state.cards, state.queue]);

  useEffect(() => {
    if (state.status !== "ready" || state.queue.length === 0 || conflict) return;
    const timer = setTimeout(flush, SYNC_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [state.status, state.queue, conflict, flush]);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      flush();
    };
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    const timer = setInterval(flush, SYNC_INTERVAL_MS);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(timer);
    };
  }, [flush]);

  const addColumn = useCallback((title) => {
    const at = nowIso();
    const column = {
      id: createId(),
      title,
      kind: "day",
      archived: false,
      cardIds: [],
      version: 0,
      lastModifiedAt: at,
    };
    dispatch(withMeta("ADD_COLUMN", { column }));
    return column.id;
  }, []);

  const renameColumn = useCallback((columnId, title) => {
    dispatch(withMeta("RENAME_COLUMN", { columnId, title }));
  }, []);

  const archiveColumn = useCallback((columnId, archived) => {
    dispatch(withMeta("ARCHIVE_COLUMN", { columnId, archived }));
  }, []);

  const addCard = useCallback((columnId, values) => {
    const card = { ...values, id: createId(), version: 0, lastModifiedAt: nowIso() };
    dispatch(withMeta("ADD_CARD", { columnId, card }));
    return card.id;
  }, []);

  const updateCard = useCallback((cardId, changes) => {
    dispatch(withMeta("UPDATE_CARD", { cardId, changes }));
  }, []);

  const deleteCard = useCallback((cardId) => {
    dispatch(withMeta("DELETE_CARD", { cardId }));
  }, []);

  const moveCard = useCallback((cardId, toColumnId, toIndex) => {
    dispatch(withMeta("MOVE_CARD", { cardId, toColumnId, toIndex }));
  }, []);

  const setBudget = useCallback((budget) => {
    dispatch(withMeta("SET_BUDGET", { budget }));
  }, []);

  const undo = useCallback(() => dispatch(withMeta("UNDO")), []);
  const redo = useCallback(() => dispatch(withMeta("REDO")), []);

  const loadSeed = useCallback(() => {
    dispatch({ type: "REPLACE_TRIP", payload: createSeedTrip() });
  }, []);

  const resetTrip = useCallback(() => {
    dispatch({ type: "REPLACE_TRIP", payload: createSampleTrip() });
  }, []);

  const keepMine = useCallback(() => {
    dispatch({ type: "KEEP_LOCAL", payload: { conflict: conflictRef.current } });
    setConflict(null);
  }, []);

  const acceptServerVersion = useCallback(() => {
    const current = conflictRef.current;
    dispatch({
      type: "USE_SERVER",
      payload: { conflict: current, mutationId: current.mutationId },
    });
    setConflict(null);
  }, []);

  const value = useMemo(
    () => ({
      state,
      online,
      syncing,
      conflict,
      toasts,
      announcement,
      notify,
      dismissToast,
      announce,
      flush,
      addColumn,
      renameColumn,
      archiveColumn,
      addCard,
      updateCard,
      deleteCard,
      moveCard,
      setBudget,
      undo,
      redo,
      loadSeed,
      resetTrip,
      keepMine,
      acceptServerVersion,
    }),
    [
      state,
      online,
      syncing,
      conflict,
      toasts,
      announcement,
      notify,
      dismissToast,
      announce,
      flush,
      addColumn,
      renameColumn,
      archiveColumn,
      addCard,
      updateCard,
      deleteCard,
      moveCard,
      setBudget,
      undo,
      redo,
      loadSeed,
      resetTrip,
      keepMine,
      acceptServerVersion,
    ],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
