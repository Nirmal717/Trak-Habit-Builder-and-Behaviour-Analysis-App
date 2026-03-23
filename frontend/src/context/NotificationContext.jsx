import { createContext, useContext, useState, useCallback } from 'react';
import { Bell, CheckCircle, AlertCircle, X, Info } from 'lucide-react';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const addNotification = useCallback((notification) => {
        const id = Date.now();
        const newNotification = {
            id,
            type: 'info', // info, success, warning, error
            title: 'System Notification',
            message: '',
            duration: 5000,
            ...notification
        };

        setNotifications(prev => [newNotification, ...prev].slice(0, 5));

        if (newNotification.duration > 0) {
            setTimeout(() => {
                removeNotification(id);
            }, newNotification.duration);
        }
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    return (
        <NotificationContext.Provider value={{ notifications, addNotification, removeNotification }}>
            {children}
            <div className="fixed bottom-6 right-6 z-[60] flex flex-col gap-3 w-80 pointer-events-none">
                {notifications.map((n) => (
                    <div
                        key={n.id}
                        className="pointer-events-auto bg-[#141415] border border-white/10 rounded-2xl p-4 shadow-2xl animate-in slide-in-from-right duration-300 flex gap-4 overflow-hidden relative group"
                    >
                        <div className={`mt-0.5 flex-shrink-0 ${
                            n.type === 'success' ? 'text-green-500' :
                            n.type === 'error' ? 'text-red-500' :
                            n.type === 'warning' ? 'text-yellow-500' : 'text-indigo-500'
                        }`}>
                            {n.type === 'success' && <CheckCircle className="w-5 h-5" />}
                            {n.type === 'error' && <AlertCircle className="w-5 h-5" />}
                            {n.type === 'warning' && <AlertCircle className="w-5 h-5" />}
                            {(n.type === 'info' || !n.type) && <Info className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                            <h4 className="text-[13px] font-black text-white leading-tight mb-1 uppercase tracking-wider">{n.title}</h4>
                            <p className="text-xs text-gray-500 font-bold leading-relaxed">{n.message}</p>
                        </div>
                        <button 
                            onClick={() => removeNotification(n.id)}
                            className="text-gray-600 hover:text-white transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                        
                        {/* Progress Bar for timeout */}
                        {n.duration > 0 && (
                            <div className="absolute bottom-0 left-0 h-0.5 bg-white/20 w-full overflow-hidden">
                                <div 
                                    className="h-full bg-indigo-500" 
                                    style={{ 
                                        animation: `notification-progress ${n.duration}ms linear forwards` 
                                    }} 
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
            
            <style>{`
                @keyframes notification-progress {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </NotificationContext.Provider>
    );
};
