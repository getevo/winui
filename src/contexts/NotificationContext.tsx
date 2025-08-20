"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Notification, generateRandomNotification } from "@/components/ui/NotificationCenter";
import { NotificationPopup } from "@/components/ui/NotificationPopup";

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}

interface NotificationProviderProps {
  children: React.ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [popupNotifications, setPopupNotifications] = useState<Notification[]>([]);

  // Add a new notification
  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
    
    // Also add to popup queue
    setPopupNotifications(prev => [...prev, notification]);
  }, []);

  // Mark notification as read
  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(() => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  }, []);

  // Delete a notification
  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  // Clear all notifications
  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Remove popup notification
  const dismissPopup = useCallback((id: string) => {
    setPopupNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  // Handle popup click (mark as read and dismiss)
  const handlePopupClick = useCallback((id: string) => {
    markAsRead(id);
    dismissPopup(id);
  }, [markAsRead, dismissPopup]);

  // Calculate unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  // Generate random notifications every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const newNotification = generateRandomNotification();
      addNotification(newNotification);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [addNotification]);

  // Add some initial notifications for demo purposes
  useEffect(() => {
    const initialNotifications = [
      generateRandomNotification(),
      generateRandomNotification(),
      generateRandomNotification()
    ];
    
    initialNotifications.forEach(notification => {
      setNotifications(prev => [...prev, notification]);
    });
  }, []);

  const contextValue: NotificationContextType = {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    unreadCount,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      
      {/* Render popup notifications */}
      <div className="fixed top-0 right-0 z-[99998] pointer-events-none">
        <div className="flex flex-col gap-2 p-4 pointer-events-auto">
          {popupNotifications.slice(0, 3).map((notification, index) => (
            <div 
              key={notification.id}
              style={{ transform: `translateY(${index * 8}px)` }}
            >
              <NotificationPopup
                notification={notification}
                onDismiss={dismissPopup}
                onMarkAsRead={handlePopupClick}
              />
            </div>
          ))}
        </div>
      </div>
    </NotificationContext.Provider>
  );
}