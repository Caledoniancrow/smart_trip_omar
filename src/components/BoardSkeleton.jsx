const SHIMMER =
  "animate-shimmer rounded-xl bg-[linear-gradient(90deg,var(--line)_25%,var(--surface)_50%,var(--line)_75%)] bg-size-[200%_100%]";

const COLUMNS = ["first", "second", "third", "fourth"];
const ROWS = ["a", "b", "c"];

export default function BoardSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden px-4 pt-4 pb-8 sm:px-6" aria-hidden="true">
      {COLUMNS.map((column) => (
        <div
          key={column}
          className="flex w-[min(19rem,85vw)] shrink-0 flex-col gap-3 rounded-2xl border border-line bg-surface p-4"
        >
          <div className={`h-6 w-2/3 ${SHIMMER}`} />
          <div className={`h-4 w-1/2 ${SHIMMER}`} />
          {ROWS.map((row) => (
            <div key={row} className={`h-31 ${SHIMMER}`} />
          ))}
        </div>
      ))}
    </div>
  );
}
