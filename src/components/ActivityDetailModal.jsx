import { useState } from "react";
import ModalFrame from "./ModalFrame";
import Icon from "./Icon";
import { TAGS, formatDuration, formatMoney } from "../utils/helpers";
import { validateActivity } from "../utils/validators";

const EMPTY_ACTIVITY = { title: "", notes: "", duration: "60", cost: "0", tags: [] };

const INPUT =
  "min-h-11 w-full rounded-xl border border-line-strong bg-surface px-3 py-2 text-base text-ink aria-invalid:border-warn";

function toFormValues(card) {
  if (!card) return EMPTY_ACTIVITY;
  return {
    title: card.title,
    notes: card.notes,
    duration: String(card.duration),
    cost: String(card.cost),
    tags: card.tags,
  };
}

export default function ActivityDetailModal({
  card,
  columnTitle,
  currency,
  startInEdit,
  onSave,
  onDelete,
  onClose,
}) {
  const [editing, setEditing] = useState(startInEdit || !card);
  const [values, setValues] = useState(() => toFormValues(card));
  const [errors, setErrors] = useState({});

  const changeField = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
  };

  const toggleTag = (tag) => {
    const tags = values.tags.includes(tag)
      ? values.tags.filter((item) => item !== tag)
      : [...values.tags, tag];
    setValues({ ...values, tags });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateActivity(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      event.currentTarget.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    onSave({
      title: values.title.trim(),
      notes: values.notes.trim(),
      duration: Number(values.duration),
      cost: Number(values.cost),
      tags: values.tags,
    });
  };

  const heading = !card ? `New activity in ${columnTitle}` : editing ? "Edit activity" : card.title;

  return (
    <ModalFrame titleId="activity-title" describedBy="activity-where" onClose={onClose}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 id="activity-title" className="font-display text-2xl leading-tight">
            {heading}
          </h2>
          <p id="activity-where" className="mt-1 text-sm text-muted">
            {columnTitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-surface"
        >
          <Icon name="close" />
        </button>
      </div>

      {!editing ? (
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-surface p-3">
              <dt className="text-sm text-muted">Time</dt>
              <dd className="text-lg font-semibold">{formatDuration(card.duration)}</dd>
            </div>
            <div className="rounded-xl bg-surface p-3">
              <dt className="text-sm text-muted">Cost</dt>
              <dd className="text-lg font-semibold">{formatMoney(card.cost, currency)}</dd>
            </div>
          </dl>
          <p className="whitespace-pre-line">{card.notes || "No notes yet."}</p>
          {card.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Tags">
              {card.tags.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full bg-tag px-3 py-1 text-sm font-semibold text-tag-ink"
                >
                  <Icon name={tag} className="size-4" />
                  {tag}
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm text-muted">
            Version {card.version} · last changed {new Date(card.lastModifiedAt).toLocaleString()}
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-warn px-4 font-semibold text-warn hover:bg-surface"
            >
              <Icon name="trash" />
              Delete
            </button>
            <button
              type="button"
              data-autofocus
              onClick={() => setEditing(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-nile px-4 font-semibold text-on-nile hover:opacity-90"
            >
              <Icon name="pencil" />
              Edit
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="activity-title-input" className="font-semibold">
              Title
            </label>
            <input
              id="activity-title-input"
              name="title"
              data-autofocus
              value={values.title}
              onChange={changeField}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "activity-title-error" : undefined}
              className={INPUT}
            />
            {errors.title && (
              <p id="activity-title-error" className="text-sm font-semibold text-warn">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="activity-duration" className="font-semibold">
                Minutes
              </label>
              <input
                id="activity-duration"
                name="duration"
                type="number"
                min="5"
                max="1440"
                step="5"
                value={values.duration}
                onChange={changeField}
                aria-invalid={Boolean(errors.duration)}
                aria-describedby={errors.duration ? "activity-duration-error" : undefined}
                className={INPUT}
              />
              {errors.duration && (
                <p id="activity-duration-error" className="text-sm font-semibold text-warn">
                  {errors.duration}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="activity-cost" className="font-semibold">
                Cost in L.E.
              </label>
              <input
                id="activity-cost"
                name="cost"
                type="number"
                min="0"
                step="10"
                value={values.cost}
                onChange={changeField}
                aria-invalid={Boolean(errors.cost)}
                aria-describedby={errors.cost ? "activity-cost-error" : undefined}
                className={INPUT}
              />
              {errors.cost && (
                <p id="activity-cost-error" className="text-sm font-semibold text-warn">
                  {errors.cost}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="activity-notes" className="font-semibold">
              Notes
            </label>
            <textarea
              id="activity-notes"
              name="notes"
              rows="3"
              value={values.notes}
              onChange={changeField}
              aria-invalid={Boolean(errors.notes)}
              aria-describedby={errors.notes ? "activity-notes-error" : undefined}
              className={INPUT}
            />
            {errors.notes && (
              <p id="activity-notes-error" className="text-sm font-semibold text-warn">
                {errors.notes}
              </p>
            )}
          </div>

          <fieldset>
            <legend className="mb-1 font-semibold">Tags</legend>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((tag) => (
                <label
                  key={tag}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-strong px-3 has-checked:border-nile has-checked:bg-tag has-checked:text-tag-ink"
                >
                  <input
                    type="checkbox"
                    checked={values.tags.includes(tag)}
                    onChange={() => toggleTag(tag)}
                    className="size-4 accent-nile"
                  />
                  <Icon name={tag} className="size-4" />
                  {tag}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={card && !startInEdit ? () => setEditing(false) : onClose}
              className="min-h-11 rounded-xl border border-line-strong px-4 font-semibold hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-nile px-4 font-semibold text-on-nile hover:opacity-90"
            >
              {card ? "Save changes" : "Add activity"}
            </button>
          </div>
        </form>
      )}
    </ModalFrame>
  );
}
