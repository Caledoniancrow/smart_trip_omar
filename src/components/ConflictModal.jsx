import ModalFrame from "./ModalFrame";
import { formatDuration, formatMoney } from "../utils/helpers";

const CARD_FIELDS = [
  ["title", "Title", (value) => value],
  ["columnId", "Day", (value, format) => format.dayName(value)],
  ["duration", "Time", (value) => formatDuration(value)],
  ["cost", "Cost", (value, format) => formatMoney(value, format.currency)],
  ["notes", "Notes", (value) => value || "None"],
  ["tags", "Tags", (value) => (value.length > 0 ? value.join(", ") : "None")],
];

const COLUMN_FIELDS = [
  ["title", "Name", (value) => value],
  ["archived", "Archived", (value) => (value ? "Yes" : "No")],
];

function isDifferent(a, b) {
  return JSON.stringify(a) !== JSON.stringify(b);
}

export default function ConflictModal({
  conflict,
  columns,
  currency,
  onKeepMine,
  onUseServer,
  onClose,
}) {
  const fields = conflict.type === "card" ? CARD_FIELDS : COLUMN_FIELDS;
  const name = conflict.type === "card" ? "activity" : "day";
  const format = {
    currency,
    dayName: (columnId) =>
      columns.find((column) => column.id === columnId)?.title ?? "A day that was removed",
  };
  const changedCount = fields.filter(([key]) =>
    isDifferent(conflict.local[key], conflict.server[key]),
  ).length;

  return (
    <ModalFrame
      role="alertdialog"
      titleId="conflict-title"
      describedBy="conflict-summary"
      onClose={onClose}
      size="max-w-2xl"
    >
      <h2 id="conflict-title" className="font-display text-2xl">
        This {name} was changed somewhere else
      </h2>
      <p id="conflict-summary" className="mt-2 text-muted">
        The server has a newer version (version {conflict.server.version}). {changedCount}{" "}
        {changedCount === 1 ? "field is" : "fields are"} different and marked below. Choose which
        version to keep.
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Your version compared with the server version</caption>
          <thead>
            <tr className="border-b border-line-strong">
              <th scope="col" className="py-2 pr-3">
                Field
              </th>
              <th scope="col" className="py-2 pr-3">
                Your version
              </th>
              <th scope="col" className="py-2">
                Server version
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map(([key, label, show]) => {
              const changed = isDifferent(conflict.local[key], conflict.server[key]);
              return (
                <tr key={key} className={`border-b border-line ${changed ? "bg-drop" : ""}`}>
                  <th scope="row" className="py-2 pr-3 align-top font-semibold">
                    {label}
                    {changed && (
                      <span className="ml-2 rounded-full bg-warn px-2 py-0.5 text-xs font-bold text-on-warn">
                        Different
                      </span>
                    )}
                  </th>
                  <td className="py-2 pr-3 align-top">{show(conflict.local[key], format)}</td>
                  <td className="py-2 align-top">{show(conflict.server[key], format)}</td>
                </tr>
              );
            })}
            <tr>
              <th scope="row" className="py-2 pr-3 align-top font-semibold">
                Last changed
              </th>
              <td className="py-2 pr-3 align-top">
                {new Date(conflict.local.lastModifiedAt).toLocaleString()}
              </td>
              <td className="py-2 align-top">
                {new Date(conflict.server.lastModifiedAt).toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onUseServer}
          className="min-h-11 rounded-xl border border-line-strong px-4 font-semibold hover:bg-surface"
        >
          Use Server Version
        </button>
        <button
          type="button"
          data-autofocus
          onClick={onKeepMine}
          className="min-h-11 rounded-xl bg-nile px-4 font-semibold text-on-nile hover:opacity-90"
        >
          Keep My Version
        </button>
      </div>
    </ModalFrame>
  );
}
