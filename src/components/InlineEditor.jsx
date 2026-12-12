import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function InlineEditor({
  value,
  label,
  onSave,
  validate,
  type = "text",
  startEditing = false,
  display,
  className = "",
}) {
  const [editing, setEditing] = useState(startEditing);
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const errorId = `${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-error`;

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const startEdit = () => {
    setDraft(String(value));
    setError("");
    setEditing(true);
  };

  const save = () => {
    const message = validate ? validate(draft) : "";
    if (message) {
      setError(message);
      return;
    }
    const next = type === "number" ? Number(draft) : draft.trim();
    if (next !== value) onSave(next);
    setEditing(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      save();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setEditing(false);
      setError("");
    }
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={startEdit}
        className={`group inline-flex max-w-full items-center gap-2 rounded-lg text-left hover:underline ${className}`}
        aria-label={`${label}: ${display ?? value}. Press to edit`}
      >
        <span className="truncate">{display ?? value}</span>
        <Icon name="pencil" className="size-4 shrink-0 opacity-60 group-hover:opacity-100" />
      </button>
    );
  }

  return (
    <span className="flex max-w-full flex-col gap-1">
      <input
        ref={inputRef}
        type={type}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={save}
        aria-label={label}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : undefined}
        min={type === "number" ? 1 : undefined}
        className="min-h-10 w-full rounded-lg border border-line-strong bg-card px-2 py-1 text-base text-ink"
      />
      {error && (
        <span id={errorId} role="alert" className="text-sm font-semibold text-warn">
          {error}
        </span>
      )}
    </span>
  );
}
