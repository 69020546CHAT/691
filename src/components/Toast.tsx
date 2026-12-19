import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { usePawBite } from '../context/PawBiteContext';

export function ToastContainer() {
  const { toasts, dismissToast } = usePawBite();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'warning'
              ? AlertTriangle
              : Info;
        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 bg-white text-neutral-900 rounded-[12.224px] px-4 py-3 border border-neutral-900"
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-[13.666px] font-semibold leading-snug">{toast.title}</p>
              {toast.detail && (
                <p className="text-[12.224px] text-neutral-600 mt-0.5 leading-snug">
                  {toast.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="ปิดการแจ้งเตือน"
              className="text-neutral-600 hover:text-neutral-900 p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
