import { useEffect } from 'react';
import { Undo2, X } from 'lucide-react';

interface ToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
}

export function Toast({ message, onUndo, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="toast">
      <span className="toast-message">{message}</span>
      <button className="toast-btn toast-undo" onClick={onUndo} title="Undo">
        <Undo2 size={14} />
        Undo
      </button>
      <button className="toast-btn toast-dismiss" onClick={onDismiss} title="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}
