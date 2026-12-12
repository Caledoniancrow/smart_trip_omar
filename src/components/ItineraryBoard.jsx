import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import DayColumn from "./DayColumn";
import { TripContext } from "../context/TripContext";
import { matchesFilters } from "../utils/helpers";

export default function ItineraryBoard({
  columns,
  cards,
  query,
  tags,
  currency,
  editColumnId,
  crash,
  onOpenCard,
  onDeleteCard,
  onAddCard,
  onArchive,
}) {
  const { moveCard, renameColumn, announce } = useContext(TripContext);
  const [focusCardId, setFocusCardId] = useState(null);
  const latest = useRef({ columns, cards });

  useEffect(() => {
    latest.current = { columns, cards };
  }, [columns, cards]);

  const isFiltering = query.trim() !== "" || tags.length > 0;

  const lists = useMemo(
    () =>
      columns.map((column) => {
        const all = column.cardIds.map((id) => cards[id]).filter(Boolean);
        const visible = isFiltering ? all.filter((card) => matchesFilters(card, query, tags)) : all;
        return { column, all, visible };
      }),
    [columns, cards, query, tags, isFiltering],
  );

  const dayNumbers = useMemo(() => {
    const numbers = {};
    let count = 0;
    for (const column of columns) {
      if (column.kind === "day") count += 1;
      numbers[column.id] = column.kind === "day" ? count : 0;
    }
    return numbers;
  }, [columns]);

  const describeMove = useCallback(
    (cardId, toColumnId, toIndex) => {
      const { columns: current, cards: currentCards } = latest.current;
      const target = current.find((column) => column.id === toColumnId);
      const card = currentCards[cardId];
      if (!target || !card) return;
      const from = current.find((column) => column.cardIds.includes(cardId));
      const sameColumn = from?.id === toColumnId;
      const size = target.cardIds.length + (sameColumn ? 0 : 1);
      const fromIndex = sameColumn ? from.cardIds.indexOf(cardId) : -1;
      const position = sameColumn && toIndex > fromIndex ? toIndex : toIndex + 1;
      moveCard(cardId, toColumnId, toIndex);
      announce(
        `Moved ${card.title} to ${target.title}, position ${Math.min(position, size)} of ${size}.`,
      );
    },
    [moveCard, announce],
  );

  const handleKeyMove = useCallback(
    (cardId, direction) => {
      const active = latest.current.columns.filter((column) => !column.archived);
      const columnIndex = active.findIndex((column) => column.cardIds.includes(cardId));
      if (columnIndex === -1) return;
      const column = active[columnIndex];
      const cardIndex = column.cardIds.indexOf(cardId);
      setFocusCardId(cardId);
      if (direction === "up" && cardIndex > 0) describeMove(cardId, column.id, cardIndex - 1);
      if (direction === "down" && cardIndex < column.cardIds.length - 1) {
        describeMove(cardId, column.id, cardIndex + 2);
      }
      const step = direction === "left" ? -1 : direction === "right" ? 1 : 0;
      const target = active[columnIndex + step];
      if (step !== 0 && target) {
        describeMove(cardId, target.id, Math.min(cardIndex, target.cardIds.length));
      }
    },
    [describeMove],
  );

  if (crash) throw new Error("Test crash started from the testing tools");

  return (
    <div
      className="flex snap-x gap-4 overflow-x-auto px-4 pt-4 pb-8 sm:px-6"
      role="region"
      aria-label="Itinerary board"
    >
      {lists.map(({ column, all, visible }) => (
        <DayColumn
          key={column.id}
          column={column}
          dayNumber={dayNumbers[column.id]}
          cards={all}
          visibleCards={visible}
          currency={currency}
          isFiltering={isFiltering}
          startEditing={editColumnId === column.id}
          focusCardId={all.some((card) => card.id === focusCardId) ? focusCardId : null}
          onOpenCard={onOpenCard}
          onDeleteCard={onDeleteCard}
          onKeyMove={handleKeyMove}
          onDropCard={describeMove}
          onAddCard={onAddCard}
          onRename={renameColumn}
          onArchive={onArchive}
        />
      ))}
    </div>
  );
}
