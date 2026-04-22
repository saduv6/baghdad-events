import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, X, Loader2 } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'loading' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    if (type !== 'loading') {
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [type, onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-400" />,
    error: <AlertCircle className="w-5 h-5 text-red-400" />,
    loading: <Loader2 className="w-5 h-5 text-green-400 animate-spin" />,
    info: <AlertCircle className="w-5 h-5 text-blue-400" />,
  };

  const borderColors = {
    success: 'border-green-500/50',
    error: 'border-red-500/50',
    loading: 'border-green-500/50',
    info: 'border-blue-500/50',
  };

  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-900 ${borderColors[type]} border backdrop-blur-sm transition-all duration-300 ${
        visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
      style={{ boxShadow: `0 0 20px rgba(0, 255, 0, 0.2)` }}
    >
      {icons[type]}
      <p className="text-sm font-medium text-white">{message}</p>
      {type !== 'loading' && (
        <button onClick={onClose} className="ml-2 hover:text-green-400 transition-colors">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; type: ToastType }>>([]);

  const addToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    return id;
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const success = (message: string) => addToast(message, 'success');
  const error = (message: string) => addToast(message, 'error');
  const loading = (message: string) => addToast(message, 'loading');
  const info = (message: string) => addToast(message, 'info');

  const ToastContainer = () => (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  );

  return { success, error, loading, info, ToastContainer, removeToast };
}
