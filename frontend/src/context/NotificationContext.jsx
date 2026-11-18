import React, { createContext, useContext, useState, useCallback } from 'react';
import { ToastContainer } from '../components/ui/Toast';

const NotificationContext = createContext({
  toasts: [],
  notify: {
    success: () => {},
    error: () => {},
    warning: () => {},
    info: () => {},
  },
  unreadCount: 0,
  setUnreadCount: () => {},
});

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(3);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(({ type = 'info', title, message, duration = 4500 }) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, type, title, message, duration }]);
    return id;
  }, []);

  const notify = {
    success: (message, title = 'Operation Successful') =>
      addToast({ type: 'success', title, message }),
    error: (message, title = 'An Error Occurred') =>
      addToast({ type: 'error', title, message }),
    warning: (message, title = 'Attention Required') =>
      addToast({ type: 'warning', title, message }),
    info: (message, title = 'Notice') =>
      addToast({ type: 'info', title, message }),
  };

  return (
    <NotificationContext.Provider
      value={{
        toasts,
        notify,
        unreadCount,
        setUnreadCount,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}

export default NotificationContext;

