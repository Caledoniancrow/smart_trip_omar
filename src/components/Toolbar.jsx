import { useState } from "react";
import Icon from "./Icon";
import { CURRENCIES, TAGS } from "../utils/helpers";
import { mockSettings, setMockSettings } from "../mocks/settings";

const NETWORK_MODES = [
  ["normal", "Normal: changes save"],
  ["error500", "Server error 500: changes roll back"],
  ["conflict409", "Conflict 409: compare versions"],
  ["offline", "Offline: changes wait in a queue"],
];

const LATENCIES = [
  [200, "Fast (0.2 s)"],
  [700, "Normal (0.7 s)"],
  [2000, "Slow (2 s)"],
];

const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line-strong bg-card px-3 font-semibold text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50";

export default function Toolbar({
  query,
  onQueryChange,
  selectedTags,
  onToggleTag,
  onClearFilters,
  resultText,
  currency,
  onCurrencyChange,
  theme,
  onToggleTheme,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAddDay,
  archivedCount,
  showArchived,
  onToggleArchived,
  online,
  syncing,
  pendingCount,
  hasConflict,
  onReviewConflict,
  onSyncNow,
  onLoadSeed,
  onResetTrip,
  onCrash,
}) {
  const [networkMode, setNetworkMode] = useState(mockSettings.mode);
  const [latency, setLatency] = useState(mockSettings.latency);
  const filtering = query.trim() !== "" || selectedTags.length > 0;

  const changeMode = (event) => {
    setNetworkMode(event.target.value);
    setMockSettings({ mode: event.target.value });
  };

  const changeLatency = (event) => {
    setLatency(Number(event.target.value));
    setMockSettings({ latency: Number(event.target.value) });
  };

  const syncLabel = hasConflict
    ? "1 conflict needs you"
    : !online
      ? `Offline · ${pendingCount} waiting`
      : syncing
        ? "Saving…"
        : pendingCount > 0
          ? `${pendingCount} waiting to sync`
          : "All changes synced";

  return (
    <section
      aria-label="Search, filters and tools"
      className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <div className="relative min-w-48 flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search activities"
            aria-label="Search activities"
            className="min-h-11 w-full rounded-xl border border-line-strong bg-card py-2 pr-3 pl-10 text-base text-ink placeholder:text-muted"
          />
        </div>

        <fieldset className="flex flex-wrap items-center gap-1.5">
          <legend className="sr-only">Filter by tag</legend>
          {TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleTag(tag)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors ${
                  active
                    ? "border-nile bg-nile text-on-nile"
                    : "border-line-strong bg-card text-ink hover:bg-surface"
                }`}
              >
                <Icon name={tag} className="size-4" />
                {tag}
              </button>
            );
          })}
          {filtering && (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-2 text-sm font-semibold underline"
            >
              Clear filters
            </button>
          )}
        </fieldset>

        <label className="flex items-center gap-2 text-sm font-semibold">
          Currency
          <select
            value={currency}
            onChange={(event) => onCurrencyChange(event.target.value)}
            className="min-h-11 rounded-xl border border-line-strong bg-card px-2 text-base text-ink"
          >
            {Object.entries(CURRENCIES).map(([code, info]) => (
              <option key={code} value={code}>
                {info.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-pressed={theme === "dark"}
          className={BUTTON}
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} />
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 pb-3 sm:px-6">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className={BUTTON}
          aria-keyshortcuts="Control+Z"
        >
          <Icon name="undo" />
          Undo
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className={BUTTON}
          aria-keyshortcuts="Control+Y"
        >
          <Icon name="redo" />
          Redo
        </button>
        <button
          type="button"
          onClick={onAddDay}
          className={`${BUTTON} border-nile bg-nile text-on-nile hover:bg-nile hover:opacity-90`}
        >
          <Icon name="plus" />
          Add day
        </button>
        {archivedCount > 0 && (
          <button
            type="button"
            onClick={onToggleArchived}
            aria-pressed={showArchived}
            className={BUTTON}
          >
            <Icon name="archive" />
            {showArchived ? "Hide archived" : `Show archived (${archivedCount})`}
          </button>
        )}

        <p role="status" aria-live="polite" className="text-sm font-semibold text-muted">
          {resultText}
        </p>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {hasConflict ? (
            <button
              type="button"
              onClick={onReviewConflict}
              className={`${BUTTON} border-warn text-warn`}
            >
              <Icon name="alert" />
              {syncLabel}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
              <Icon name={online ? "cloud" : "offline"} className="size-5" />
              {syncLabel}
            </span>
          )}

          <details className="relative">
            <summary className={`${BUTTON} cursor-pointer list-none`}>Testing tools</summary>
            <div className="absolute right-0 z-40 mt-2 flex w-72 animate-pop flex-col gap-3 rounded-2xl border border-line bg-card p-4 shadow-xl">
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Mock server
                <select
                  value={networkMode}
                  onChange={changeMode}
                  className="min-h-11 rounded-xl border border-line-strong bg-card px-2 text-base text-ink"
                >
                  {NETWORK_MODES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Network delay
                <select
                  value={latency}
                  onChange={changeLatency}
                  className="min-h-11 rounded-xl border border-line-strong bg-card px-2 text-base text-ink"
                >
                  {LATENCIES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={onSyncNow} className={BUTTON}>
                Sync now
              </button>
              <button type="button" onClick={onLoadSeed} className={BUTTON}>
                Load 520 demo activities
              </button>
              <button type="button" onClick={onResetTrip} className={BUTTON}>
                Reset to the sample trip
              </button>
              <button type="button" onClick={onCrash} className={BUTTON}>
                Test the error screen
              </button>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
