import ModalFrame from "./ModalFrame";

export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  return (
    <ModalFrame
      role="alertdialog"
      titleId="confirm-title"
      describedBy="confirm-message"
      onClose={onCancel}
      size="max-w-md"
    >
      <h2 id="confirm-title" className="font-display text-2xl">
        {title}
      </h2>
      <p id="confirm-message" className="mt-2 text-muted">
        {message}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          data-autofocus
          onClick={onCancel}
          className="min-h-11 rounded-xl border border-line-strong px-4 font-semibold hover:bg-surface"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-11 rounded-xl bg-warn px-4 font-semibold text-on-warn hover:opacity-90"
        >
          {confirmLabel}
        </button>
      </div>
    </ModalFrame>
  );
}
