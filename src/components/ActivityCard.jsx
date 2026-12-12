import { memo, useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { formatDuration, formatMoney } from "../utils/helpers";

function ActivityCard({
  card,
  currency,
  position,
  setSize,
  shouldFocus,
  animate,
  onOpen,
  onDelete,
  onKeyMove,
}) {
  const [dragging, setDragging] = useState(false);
  const openRef = useRef(null);
  const mainTag = card.tags[0] ?? "Sightseeing";

  useEffect(() => {
    if (shouldFocus) openRef.current?.focus();
  }, [shouldFocus]);

  const handleDragStart = (event) => {
    event.dataTransfer.setData("text/plain", card.id);
    event.dataTransfer.effectAllowed = "move";
    setDragging(true);
  };

  const handleKeyDown = (event) => {
    if (!event.altKey) return;
    const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    onKeyMove(card.id, direction);
  };

  return (
    <li
      draggable="true"
      onDragStart={handleDragStart}
      onDragEnd={() => setDragging(false)}
      aria-posinset={position}
      aria-setsize={setSize}
      className={`group relative flex h-31 cursor-grab flex-col rounded-xl border border-line bg-card p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing ${
        dragging ? "rotate-2 opacity-50" : ""
      } ${animate ? "animate-rise" : ""}`}
    >
      <div className="flex items-start gap-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-tag text-tag-ink">
          <Icon name={mainTag} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <button
            ref={openRef}
            type="button"
            onClick={() => onOpen(card.id)}
            onKeyDown={handleKeyDown}
            aria-describedby="card-move-hint"
            className="block w-full truncate rounded text-left font-semibold leading-snug after:absolute after:inset-0 after:rounded-xl after:content-['']"
          >
            {card.title}
          </button>
          <p className="truncate text-sm text-muted">{card.notes || "No notes yet"}</p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(card.id)}
          aria-label={`Delete ${card.title}`}
          className="relative z-10 -m-1 rounded-lg p-1.5 text-muted opacity-70 hover:bg-surface hover:text-warn hover:opacity-100 focus-visible:opacity-100"
        >
          <Icon name="trash" className="size-4" />
        </button>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 text-sm font-semibold tabular-nums">
        <span className="inline-flex items-center gap-1">
          <Icon name="clock" className="size-4 text-muted" />
          {formatDuration(card.duration)}
        </span>
        <span>{formatMoney(card.cost, currency)}</span>
      </div>
      <ul className="mt-1.5 flex gap-1 overflow-hidden" aria-label="Tags">
        {card.tags.map((tag) => (
          <li
            key={tag}
            className="rounded-md bg-tag px-2 py-0.5 text-xs font-semibold text-tag-ink"
          >
            {tag}
          </li>
        ))}
      </ul>
    </li>
  );
}

export default memo(ActivityCard);
