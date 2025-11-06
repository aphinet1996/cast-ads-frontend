import React from 'react';
import { AlertCircle, CheckCircle, X } from 'lucide-react';

interface NotificationBarProps {
  error: string;
  success: string;
  onClear: () => void;
}

const NotificationBar: React.FC<NotificationBarProps> = ({ error, success, onClear }) => {
  if (!error && !success) return null;

  return (
    <div className={`fixed top-6 right-6 z-50 p-4 rounded-2xl shadow-2xl backdrop-blur-md border transition-all duration-500 transform ${error ? 'bg-red-500/90 text-white border-red-400' : 'bg-emerald-500/90 text-white border-emerald-400'
      } ${error || success ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
      <div className="flex items-center space-x-3">
        {error ? <AlertCircle className="w-6 h-6" /> : <CheckCircle className="w-6 h-6" />}
        <span className="font-semibold">{error || success}</span>
        <button
          onClick={onClear}
          className="p-1 rounded-full hover:bg-white/20 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default NotificationBar;