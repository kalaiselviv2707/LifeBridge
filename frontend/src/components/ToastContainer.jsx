import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

const ToastContainer = () => {
  const { toasts, dismissToast } = useNotifications();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? 'border-l-4 border-[#16A34A] bg-white text-slate-800'
            : toast.type === 'error' || toast.type === 'alert'
            ? 'border-l-4 border-[#DC2626] bg-white text-slate-800'
            : 'border-l-4 border-[#2563EB] bg-white text-slate-800';

        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error' || toast.type === 'alert'
            ? AlertCircle
            : Info;

        return (
          <div
            key={toast.id}
            className={`shadow-lg rounded-lg p-3.5 flex items-start gap-3 border border-slate-200 ${styles}`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5 text-slate-700" />
            <div className="flex-1 text-sm">
              {toast.title && <p className="font-semibold text-slate-900">{toast.title}</p>}
              <p className="text-slate-600">{toast.message}</p>
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
