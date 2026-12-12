import { memo, useMemo, useState } from "react";
import ActivityCard from "./ActivityCard";
import InlineEditor from "./InlineEditor";
import Icon from "./Icon";
import { validateColumnTitle } from "../utils/validators";
import {
  CARD_ROW_HEIGHT,
  OVERPACKED_MINUTES,
  VIRTUALIZE_AFTER,
  formatDuration,
  formatMoney,
  sumCards,
} from "../utils/helpers";

const VIEWPORT_HEIGHT = 560;
const OVERSCAN = 4;

function DayColumn({
  column,
  dayNumber,
  cards,
  visibleCards,
  currency,
  isFiltering,
  startEditing,
  focusCardId,
  onOpenCard,
  onDeleteCard,
  onKeyMove,
  onDropCard,
  onAddCard,
  onRename,
  onArchive,
}) {
  const [dropIndex, setDropIndex] = useState(null);
  const [scrollTop, setScrollTop] = useState(0);
  const totals = useMemo(() => sumCards(cards), [cards]);
  const isDay = column.kind === "day";
  const overpacked = isDay && totals.minutes > OVERPACKED_MINUTES;
  const virtual = visibleCards.length > VIRTUALIZE_AFTER;

  const start = virtual ? Math.max(0, Math.floor(scrollTop / CARD_ROW_HEIGHT) - OVERSCAN) : 0;
  const end = virtual
    ? Math.min(
        visibleCards.length,
        Math.ceil((scrollTop + VIEWPORT_HEIGHT) / CARD_ROW_HEIGHT) + OVERSCAN,
      )
    : visibleCards.length;
  const shown = visibleCards.slice(start, end);

  const indexFromPointer = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const offset = event.clientY - box.top + event.currentTarget.scrollTop - 12;
    return Math.max(0, Math.min(visibleCards.length, Math.round(offset / CARD_ROW_HEIGHT)));
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const index = indexFromPointer(event);
    if (index !== dropIndex) setDropIndex(index);
  };

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setDropIndex(null);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const cardId = event.dataTransfer.getData("text/plain");
    const visibleIndex = indexFromPointer(event);
    setDropIndex(null);
    if (!cardId) return;
    const before = visibleCards[visibleIndex];
    const last = visibleCards[visibleCards.length - 1];
    const fullIndex = before
      ? column.cardIds.indexOf(before.id)
      : last
        ? column.cardIds.indexOf(last.id) + 1
        : column.cardIds.length;
    onDropCard(cardId, column.id, fullIndex);
  };

  const dropping = dropIndex !== null;

  return (
    <section
      aria-labelledby={`column-${column.id}`}
      className={`relative flex w-[min(19rem,85vw)] shrink-0 snap-start flex-col rounded-2xl border bg-surface transition-colors ${
        dropping ? "border-clay bg-drop ring-2 ring-clay" : "border-line"
      } ${column.archived ? "opacity-75" : ""}`}
    >
      <header className="border-b border-line px-4 pt-3 pb-3">
        <div className="flex items-start gap-3">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-full border-2 font-display text-lg ${
              isDay ? "border-nile text-nile" : "border-dashed border-line-strong text-muted"
            }`}
            aria-hidden="true"
          >
            {isDay ? dayNumber : "?"}
          </span>
          <h2
            id={`column-${column.id}`}
            className="min-w-0 flex-1 font-display text-lg leading-tight"
          >
            <InlineEditor
              value={column.title}
              label="Day name"
              onSave={(title) => onRename(column.id, title)}
              validate={validateColumnTitle}
              startEditing={startEditing}
            />
          </h2>
          {isDay && (
            <button
              type="button"
              onClick={() => onArchive(column, !column.archived)}
              aria-label={column.archived ? `Restore ${column.title}` : `Archive ${column.title}`}
              className="-m-1 rounded-lg p-1.5 text-muted hover:bg-paper hover:text-ink"
            >
              <Icon name={column.archived ? "restore" : "archive"} className="size-5" />
            </button>
          )}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-muted tabular-nums">
          <span>{formatDuration(totals.minutes)}</span>
          <span>{formatMoney(totals.cost, currency)}</span>
          <span>
            {cards.length} {cards.length === 1 ? "activity" : "activities"}
          </span>
        </p>
        <div role="status">
          {overpacked && (
            <p className="mt-2 inline-flex animate-pulse-soft items-center gap-1.5 rounded-full bg-warn px-3 py-1 text-sm font-bold text-on-warn">
              <Icon name="alert" className="size-4" />
              <span className="sr-only">{column.title}:</span>
              Overpacked day: over 12 hours planned
            </p>
          )}
        </div>
      </header>

      <ol
        aria-label={`Activities in ${column.title}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onScroll={virtual ? (event) => setScrollTop(event.currentTarget.scrollTop) : undefined}
        style={virtual ? { height: VIEWPORT_HEIGHT } : undefined}
        className={`relative flex min-h-28 flex-col gap-3 p-3 ${virtual ? "overflow-y-auto" : ""}`}
      >
        {virtual && (
          <li
            aria-hidden="true"
            style={{ height: start * CARD_ROW_HEIGHT - (start ? 12 : 0) }}
            className="shrink-0"
          />
        )}
        {shown.map((card, offset) => {
          const index = start + offset;
          return (
            <ActivityCard
              key={card.id}
              card={card}
              currency={currency}
              position={index + 1}
              setSize={visibleCards.length}
              shouldFocus={focusCardId === card.id}
              animate={!virtual}
              onEdit={onOpenCard}
              onMove={onKeyMove}
              onDelete={onDeleteCard}
            />
          );
        })}
        {virtual && (
          <li
            aria-hidden="true"
            style={{ height: Math.max(0, (visibleCards.length - end) * CARD_ROW_HEIGHT - 12) }}
            className="shrink-0"
          />
        )}
        {visibleCards.length === 0 && (
          <li className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong p-4 text-center text-sm text-muted">
            <svg viewBox="0 0 64 40" className="h-10 w-16" aria-hidden="true" focusable="false">
              <path d="M6 30h52l-7 8H13Z" fill="currentColor" opacity="0.35" />
              <path d="M32 28V4" stroke="currentColor" strokeWidth="2.5" />
              <path d="M34 6c10 8 14 14 15 22H34Z" fill="currentColor" opacity="0.55" />
            </svg>
            {isFiltering && cards.length > 0
              ? "No activities here match your search or tags."
              : "Nothing planned yet. Drag an activity here or add one."}
          </li>
        )}
        {dropping && (
          <li
            aria-hidden="true"
            className="pointer-events-none absolute right-3 left-3 h-1 animate-fade rounded-full bg-clay"
            style={{ top: 12 + dropIndex * CARD_ROW_HEIGHT - 8 }}
          />
        )}
      </ol>

      {!column.archived && (
        <button
          type="button"
          onClick={() => onAddCard(column.id)}
          className="mx-3 mb-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line-strong font-semibold text-ink hover:border-nile hover:bg-card"
        >
          <Icon name="plus" className="size-5" />
          Add activity
        </button>
      )}
    </section>
  );
}

function sameItems(first, second) {
  return first.length === second.length && first.every((item, index) => item === second[index]);
}

function areColumnPropsEqual(previous, next) {
  return Object.keys(next).every((key) => {
    if (key === "cards" || key === "visibleCards") return sameItems(previous[key], next[key]);
    return previous[key] === next[key];
  });
}

export default memo(DayColumn, areColumnPropsEqual);
