import { useEffect } from "react";
import Icon from "./Icon";

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 6000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const isError = toast.tone === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className="flex animate-slide-up items-start gap-3 rounded-xl bg-toast px-4 py-3 text-on-toast shadow-xl"
    >
      <Icon name={isError ? "alert" : "cloud"} className="mt-0.5 size-5 shrink-0" />
      <p className="flex-1 font-semibold">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="-m-1 rounded-lg p-1 hover:opacity-80"
        aria-label="Dismiss message"
      >
        <Icon name="close" className="size-5" />
      </button>
    </div>
  );
}

export default function Toast({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex w-[min(30rem,calc(100%-2rem))] -translate-x-1/2 flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
