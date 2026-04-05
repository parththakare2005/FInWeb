import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle, XCircle, Info } from 'lucide-react';

const ToastContext = createContext();
let toastFn = null;

export function useToast() {
  return useContext(ToastContext);
}

export function showToast(msg, type = 'info') {
  if (toastFn) toastFn(msg, type);
}

const ICONS = { success: CheckCircle, error: XCircle, info: Info };

export default function Toast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  useEffect(() => { toastFn = addToast; return () => { toastFn = null; }; }, [addToast]);

  return (
    <div className="toast-container">
      {toasts.map(t => {
        const Icon = ICONS[t.type] || Info;
        return (
          <div key={t.id} className={`toast ${t.type}`}>
            <Icon size={14} />
            {t.msg}
          </div>
        );
      })}
    </div>
  );
}
