import { useEffect } from 'react';
import { CheckCircle, XCircle, Info, AlertCircle, X } from 'lucide-react';

// Konfigurasi tampilan per tipe toast
const toastConfig = {
  success: {
    icon: CheckCircle,
    bg: 'bg-green-50 border-green-200',
    text: 'text-green-800',
    icon_color: 'text-green-500',
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-50 border-red-200',
    text: 'text-red-800',
    icon_color: 'text-red-500',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-50 border-blue-200',
    text: 'text-blue-800',
    icon_color: 'text-blue-500',
  },
  warning: {
    icon: AlertCircle,
    bg: 'bg-yellow-50 border-yellow-200',
    text: 'text-yellow-800',
    icon_color: 'text-yellow-500',
  },
};

// Satu item toast
const ToastItem = ({ toast, onRemove }) => {
  const config = toastConfig[toast.type] || toastConfig.info;
  const Icon = config.icon;

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 border rounded-xl shadow-lg backdrop-blur-sm
        ${config.bg} ${config.text} min-w-[280px] max-w-sm animate-slide-in`}
    >
      <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${config.icon_color}`} />
      <p className="text-sm font-medium flex-1">{toast.message}</p>
      <button
        onClick={() => onRemove(toast.id)}
        className="flex-shrink-0 text-current opacity-60 hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// Container toast di pojok kanan atas
const Toast = ({ toasts = [], onRemove }) => {
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};

export default Toast;
