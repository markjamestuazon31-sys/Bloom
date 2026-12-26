import { useAuth } from '../context/AuthContext';
import { Wifi, WifiOff } from 'lucide-react';

export default function OnlineIndicator() {
  const { isOnline } = useAuth();

  return (
    <div 
      className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full transition-colors ${
        isOnline 
          ? 'bg-sage-100 text-sage-600' 
          : 'bg-red-100 text-red-600'
      }`}
      title={isOnline ? 'Connected to internet' : 'No internet – sales will sync when back online'}
    >
      {isOnline ? (
        <>
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sage-400 opacity-60"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sage-500"></span>
          </span>
          <span className="hidden sm:inline">Online</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3" />
          <span className="hidden sm:inline">Offline</span>
        </>
      )}
    </div>
  );
}
