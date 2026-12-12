import { Suspense, lazy, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { TripContext } from "./context/TripContext";
import { TripProvider } from "./context/TripProvider";
import Header from "./components/Header";
import Toolbar from "./components/Toolbar";
import ItineraryBoard from "./components/ItineraryBoard";
import BoardSkeleton from "./components/BoardSkeleton";
import ErrorBoundary from "./components/ErrorBoundary";
import ConfirmDialog from "./components/ConfirmDialog";
import Toast from "./components/Toast";
import { loadPreference, savePreference } from "./services/storage";
import {
  buildFilterSearch,
  getTripTotals,
  isTypingTarget,
  matchesFilters,
  readFiltersFromUrl,
} from "./utils/helpers";

const ActivityDetailModal = lazy(() => import("./components/ActivityDetailModal"));
const ConflictModal = lazy(() => import("./components/ConflictModal"));

function getStartingTheme() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return loadPreference("theme", prefersDark ? "dark" : "light");
}

function ModalLoading({ label }) {
  return (
    <div role="status" className="fixed inset-0 z-50 grid place-items-center bg-black/30">
      <span className="inline-flex items-center gap-3 rounded-xl bg-card px-4 py-3 font-semibold text-ink shadow-lg">
        <span
          className="size-5 animate-spin rounded-full border-2 border-line-strong border-t-nile"
          aria-hidden="true"
        />
        {label}
      </span>
    </div>
  );
}

function Planner() {
  const {
    state,
    online,
    syncing,
    conflict,
    toasts,
    announcement,
    dismissToast,
    announce,
    flush,
    addColumn,
    archiveColumn,
    addCard,
    updateCard,
    deleteCard,
    setBudget,
    undo,
    redo,
    loadSeed,
    resetTrip,
    keepMine,
    acceptServerVersion,
  } = useContext(TripContext);

  const [theme, setTheme] = useState(getStartingTheme);
  const [currency, setCurrency] = useState(() => loadPreference("currency", "EGP"));
  const [query, setQuery] = useState(() => readFiltersFromUrl(window.location.search).query);
  const [tags, setTags] = useState(() => readFiltersFromUrl(window.location.search).tags);
  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [editColumnId, setEditColumnId] = useState(null);
  const [crash, setCrash] = useState(false);
  const [hiddenConflict, setHiddenConflict] = useState(null);

  const ready = state.status === "ready";
  const firstOpenColumn = state.columns.find((column) => !column.archived);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    savePreference("theme", theme);
    return () => root.classList.remove("dark");
  }, [theme]);

  useEffect(() => {
    savePreference("currency", currency);
  }, [currency]);

  useEffect(() => {
    const search = buildFilterSearch(query, tags);
    if (search !== window.location.search) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${search}${window.location.hash}`,
      );
    }
  }, [query, tags]);

  useEffect(() => {
    const handlePopState = () => {
      const filters = readFiltersFromUrl(window.location.search);
      setQuery(filters.query);
      setTags(filters.tags);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!ready || modal || confirm || isTypingTarget(event.target)) return;
      const key = event.key.toLowerCase();
      const command = event.ctrlKey || event.metaKey;
      if (command && key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (command && (key === "y" || (key === "z" && event.shiftKey))) {
        event.preventDefault();
        redo();
      } else if (((command && !event.altKey) || (event.altKey && !command)) && key === "n") {
        event.preventDefault();
        if (firstOpenColumn) setModal({ kind: "new", columnId: firstOpenColumn.id });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [ready, modal, confirm, firstOpenColumn, undo, redo]);

  const totals = useMemo(
    () => getTripTotals(state.columns, state.cards),
    [state.columns, state.cards],
  );

  const shownColumns = useMemo(
    () => (showArchived ? state.columns : state.columns.filter((column) => !column.archived)),
    [state.columns, showArchived],
  );

  const archivedCount = state.columns.filter((column) => column.archived).length;
  const isFiltering = query.trim() !== "" || tags.length > 0;

  const resultText = useMemo(() => {
    const boardCards = shownColumns.flatMap((column) =>
      column.cardIds.map((id) => state.cards[id]).filter(Boolean),
    );
    if (!isFiltering) return `${boardCards.length} activities on the board`;
    const matches = boardCards.filter((card) => matchesFilters(card, query, tags)).length;
    return `Showing ${matches} of ${boardCards.length} activities`;
  }, [shownColumns, state.cards, isFiltering, query, tags]);

  const openCard = useCallback((cardId) => setModal({ kind: "card", cardId }), []);

  const startAddCard = useCallback((columnId) => setModal({ kind: "new", columnId }), []);

  const requestDeleteCard = useCallback(
    (cardId) => setConfirm({ action: "deleteCard", id: cardId }),
    [],
  );

  const handleArchive = useCallback(
    (column, archived) => {
      if (archived) {
        setConfirm({ action: "archiveColumn", id: column.id });
      } else {
        archiveColumn(column.id, false);
        announce(`${column.title} is back on the board.`);
      }
    },
    [archiveColumn, announce],
  );

  const handleAddDay = () => {
    const dayCount = state.columns.filter((column) => column.kind === "day").length;
    const columnId = addColumn(`Day ${dayCount + 1}`);
    setEditColumnId(columnId);
    announce(`Added Day ${dayCount + 1}. Type a name for it.`);
  };

  const toggleTag = (tag) => {
    setTags(tags.includes(tag) ? tags.filter((item) => item !== tag) : [...tags, tag]);
  };

  const clearFilters = () => {
    setQuery("");
    setTags([]);
  };

  const closeModal = useCallback(() => setModal(null), []);

  const modalCard = modal?.kind === "card" ? state.cards[modal.cardId] : null;
  const modalColumn =
    modal?.kind === "new"
      ? state.columns.find((column) => column.id === modal.columnId)
      : state.columns.find((column) => column.id === modalCard?.columnId);

  const saveActivity = (values) => {
    if (modal.kind === "new") {
      addCard(modal.columnId, values);
      announce(`Added ${values.title} to ${modalColumn.title}.`);
    } else {
      updateCard(modal.cardId, values);
      announce(`Saved ${values.title}.`);
    }
    setModal(null);
  };

  const confirmDetails = (() => {
    if (!confirm) return null;
    if (confirm.action === "deleteCard") {
      const card = state.cards[confirm.id];
      return {
        title: "Delete this activity?",
        message: `${card?.title ?? "This activity"} will be removed. You can bring it back with Undo.`,
        confirmLabel: "Delete activity",
      };
    }
    if (confirm.action === "archiveColumn") {
      const column = state.columns.find((item) => item.id === confirm.id);
      return {
        title: "Archive this day?",
        message: `${column?.title ?? "This day"} will be hidden and left out of the totals. You can show it again from the toolbar.`,
        confirmLabel: "Archive day",
      };
    }
    if (confirm.action === "loadSeed") {
      return {
        title: "Load 520 demo activities?",
        message:
          "This replaces your trip with a large demo trip for testing speed. Undo history is cleared.",
        confirmLabel: "Load demo trip",
      };
    }
    return {
      title: "Reset to the sample trip?",
      message: "This replaces your trip with the 6-day Egypt sample. Undo history is cleared.",
      confirmLabel: "Reset trip",
    };
  })();

  const runConfirm = () => {
    if (confirm.action === "deleteCard") {
      const title = state.cards[confirm.id]?.title;
      deleteCard(confirm.id);
      if (modal?.cardId === confirm.id) setModal(null);
      announce(`Deleted ${title}.`);
    } else if (confirm.action === "archiveColumn") {
      const column = state.columns.find((item) => item.id === confirm.id);
      archiveColumn(confirm.id, true);
      announce(`Archived ${column?.title}.`);
    } else if (confirm.action === "loadSeed") {
      loadSeed();
      announce("Loaded 520 demo activities.");
    } else {
      resetTrip();
      announce("The sample trip is back.");
    }
    setConfirm(null);
  };

  const conflictKey = conflict ? `${conflict.mutationId}:${conflict.id}` : null;
  const showConflict = conflict && hiddenConflict !== conflictKey;

  return (
    <>
      <a
        href="#board"
        className="fixed top-2 left-2 z-[60] -translate-y-20 rounded-xl bg-nile px-4 py-3 font-semibold text-on-nile focus:translate-y-0"
      >
        Skip to the board
      </a>

      {ready ? (
        <Header trip={state.trip} totals={totals} currency={currency} onBudgetChange={setBudget} />
      ) : (
        <div className="h-56 animate-shimmer bg-band" aria-hidden="true" />
      )}

      <Toolbar
        query={query}
        onQueryChange={setQuery}
        selectedTags={tags}
        onToggleTag={toggleTag}
        onClearFilters={clearFilters}
        resultText={ready ? resultText : "Loading your trip…"}
        currency={currency}
        onCurrencyChange={setCurrency}
        theme={theme}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        canUndo={state.past.length > 0}
        canRedo={state.future.length > 0}
        onUndo={undo}
        onRedo={redo}
        onAddDay={handleAddDay}
        archivedCount={archivedCount}
        showArchived={showArchived}
        onToggleArchived={() => setShowArchived(!showArchived)}
        online={online}
        syncing={syncing}
        pendingCount={state.queue.length}
        hasConflict={Boolean(conflict)}
        onReviewConflict={() => setHiddenConflict(null)}
        onSyncNow={flush}
        onLoadSeed={() => setConfirm({ action: "loadSeed" })}
        onResetTrip={() => setConfirm({ action: "reset" })}
        onCrash={() => setCrash(true)}
      />

      <main id="board" tabIndex={-1} className="mx-auto max-w-[100rem] focus:outline-none">
        <h2 className="sr-only">Itinerary</h2>
        {ready ? (
          <ErrorBoundary onReset={() => setCrash(false)}>
            <ItineraryBoard
              columns={shownColumns}
              cards={state.cards}
              query={query}
              tags={tags}
              currency={currency}
              editColumnId={editColumnId}
              crash={crash}
              onOpenCard={openCard}
              onDeleteCard={requestDeleteCard}
              onAddCard={startAddCard}
              onArchive={handleArchive}
            />
          </ErrorBoundary>
        ) : (
          <BoardSkeleton />
        )}
        <p id="card-move-hint" className="sr-only">
          Press Enter to open. Press Alt with the arrow keys to move this activity.
        </p>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
        {!ready && (
          <p role="status" className="sr-only">
            Loading your trip
          </p>
        )}

        <Toast toasts={toasts} onDismiss={dismissToast} />
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-24 text-sm text-muted sm:px-6">
        Shortcuts: Ctrl or Cmd + Z to undo, Ctrl + Y or Ctrl + Shift + Z to redo, Ctrl + N or Alt +
        N for a new activity. On a card, Alt + arrow keys move it.
      </footer>

      <Suspense
        fallback={
          <ModalLoading
            label={
              modal?.kind === "new"
                ? "Loading the new activity form…"
                : "Loading the activity details…"
            }
          />
        }
      >
        {modal && modalColumn && (modal.kind === "new" || modalCard) && (
          <ActivityDetailModal
            key={modal.kind === "new" ? `new-${modal.columnId}` : modal.cardId}
            card={modalCard}
            columnTitle={modalColumn.title}
            currency={currency}
            startInEdit={false}
            onSave={saveActivity}
            onDelete={() => requestDeleteCard(modal.cardId)}
            onClose={closeModal}
          />
        )}
      </Suspense>
      <Suspense fallback={<ModalLoading label="Loading the version comparison…" />}>
        {showConflict && !modal && !confirm && (
          <ConflictModal
            conflict={conflict}
            columns={state.columns}
            currency={currency}
            onKeepMine={keepMine}
            onUseServer={acceptServerVersion}
            onClose={() => setHiddenConflict(conflictKey)}
          />
        )}
      </Suspense>

      {confirm && confirmDetails && (
        <ConfirmDialog
          title={confirmDetails.title}
          message={confirmDetails.message}
          confirmLabel={confirmDetails.confirmLabel}
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <TripProvider>
      <Planner />
    </TripProvider>
  );
}
