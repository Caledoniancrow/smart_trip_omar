const PATHS = {
  Transit:
    "M6 16V7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v9M6 12h12M8 19l-1 2M16 19l1 2M6 16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1M9 14.5h.01M15 14.5h.01",
  Food: "M4 11h16a8 8 0 0 1-16 0ZM12 11V4M8 7c0-1.5 1-2.5 1-3.5M16 7c0-1.5 1-2.5 1-3.5",
  Sightseeing: "M12 3 8 21h8L12 3ZM6 21h12M10.5 12h3",
  Hotel:
    "M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v1M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  Shopping: "M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  pencil: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4",
  undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  redo: "m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h3",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  cloud: "M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 18H7Z",
  offline: "M3 3l18 18M7 18a4 4 0 0 1-.5-8M10 6a6 6 0 0 1 8 5.5A3.5 3.5 0 0 1 19 17.6",
  archive: "M3 5h18v4H3zM5 9v10h14V9M10 13h4",
  restore: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  alert: "M12 3 2 20h20L12 3ZM12 10v4M12 17h.01",
  close: "M6 6l12 12M18 6 6 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4",
};

export default function Icon({ name, className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name] ?? PATHS.plus} />
    </svg>
  );
}
