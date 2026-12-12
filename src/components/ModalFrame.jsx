import { useEffect, useRef } from "react";
import { getFocusable, trapTab } from "../utils/focus";

export default function ModalFrame({
  titleId,
  describedBy,
  role = "dialog",
  onClose,
  children,
  size = "max-w-lg",
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    const panel = panelRef.current;
    const first = panel.querySelector("[data-autofocus]") ?? getFocusable(panel)[0];
    first?.focus();
    return () => opener?.focus?.();
  }, []);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      } else if (event.key === "Tab") {
        trapTab(event, panelRef.current);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade bg-black/50" aria-hidden="true" />
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        className={`relative max-h-[90vh] w-full ${size} animate-pop overflow-y-auto rounded-2xl border border-line bg-card p-5 text-ink shadow-2xl sm:p-6`}
      >
        {children}
      </div>
    </div>
  );
}
