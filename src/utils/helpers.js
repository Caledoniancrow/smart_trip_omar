export const TAGS = ["Transit", "Food", "Sightseeing", "Hotel", "Shopping"];

export const CURRENCIES = {
  EGP: { label: "L.E.", rate: 1 },
  USD: { label: "USD", rate: 50 },
  EUR: { label: "EUR", rate: 54 },
};

export const OVERPACKED_MINUTES = 720;
export const VIRTUALIZE_AFTER = 30;
export const CARD_ROW_HEIGHT = 136;
export const SYNC_INTERVAL_MS = 45000;
export const SYNC_DEBOUNCE_MS = 300;

export function createId() {
  return crypto.randomUUID();
}

export function nowIso() {
  return new Date().toISOString();
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${rest} min`;
}

export function formatMoney(amountInEgp, currency) {
  const { label, rate } = CURRENCIES[currency] ?? CURRENCIES.EGP;
  const value = (amountInEgp / rate).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (currency === "USD") return `$${value}`;
  if (currency === "EUR") return `€${value}`;
  return `${value} ${label}`;
}

export function sumCards(cardList) {
  return cardList.reduce(
    (totals, card) => ({
      minutes: totals.minutes + card.duration,
      cost: totals.cost + card.cost,
    }),
    { minutes: 0, cost: 0 },
  );
}

export function getTripTotals(columns, cards) {
  return columns
    .filter((column) => column.kind === "day" && !column.archived)
    .reduce(
      (totals, column) => {
        const dayCards = column.cardIds.map((id) => cards[id]).filter(Boolean);
        const sums = sumCards(dayCards);
        return {
          spend: totals.spend + sums.cost,
          minutes: totals.minutes + sums.minutes,
          activities: totals.activities + dayCards.length,
        };
      },
      { spend: 0, minutes: 0, activities: 0 },
    );
}

export function matchesFilters(card, query, tags) {
  const text = `${card.title} ${card.notes}`.toLowerCase();
  const matchesQuery = text.includes(query.trim().toLowerCase());
  const matchesTags = tags.length === 0 || card.tags.some((tag) => tags.includes(tag));
  return matchesQuery && matchesTags;
}

export function readFiltersFromUrl(search) {
  const params = new URLSearchParams(search);
  return {
    query: params.get("q") ?? "",
    tags: params.getAll("tag").filter((tag) => TAGS.includes(tag)),
  };
}

export function buildFilterSearch(query, tags) {
  const params = new URLSearchParams();
  tags.forEach((tag) => params.append("tag", tag));
  if (query.trim()) params.set("q", query.trim());
  const search = params.toString();
  return search ? `?${search}` : "";
}

export function isTypingTarget(element) {
  if (!element) return false;
  const tag = element.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || element.isContentEditable;
}

export function findColumnOfCard(columns, cardId) {
  return columns.find((column) => column.cardIds.includes(cardId));
}
