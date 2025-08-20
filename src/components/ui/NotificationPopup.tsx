"use client";

import React, { useEffect, useState } from "react";
import { Button } from "./button";
import { X } from "lucide-react";
import { Notification } from "./NotificationCenter";
import { format } from "date-fns";

interface NotificationPopupProps {
  notification: Notification;
  onDismiss: (id: string) => void;
  onMarkAsRead: (id: string) => void;
}

const getNotificationIcon = (notification: Notification) => {
  if (notification.icon) return notification.icon;
  return null;
};

const getNotificationBgColor = (type: Notification['type']) => {
  switch (type) {
    case 'message':
      return 'bg-blue-50 border-blue-200';
    case 'system':
      return 'bg-gray-50 border-gray-200';
    case 'warning':
      return 'bg-orange-50 border-orange-200';
    case 'success':
      return 'bg-green-50 border-green-200';
    case 'info':
      return 'bg-purple-50 border-purple-200';
    default:
      return 'bg-gray-50 border-gray-200';
  }
};

const getNotificationAccentColor = (type: Notification['type']) => {
  switch (type) {
    case 'message':
      return 'text-blue-600';
    case 'system':
      return 'text-gray-600';
    case 'warning':
      return 'text-orange-600';
    case 'success':
      return 'text-green-600';
    case 'info':
      return 'text-purple-600';
    default:
      return 'text-gray-600';
  }
};

export function NotificationPopup({ notification, onDismiss, onMarkAsRead }: NotificationPopupProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Animate in
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    // Auto dismiss after 5 seconds
    const dismissTimer = setTimeout(() => {
      handleDismiss();
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(dismissTimer);
    };
  }, []);

  const handleDismiss = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onDismiss(notification.id);
    }, 300);
  };

  const handleClick = () => {
    onMarkAsRead(notification.id);
    handleDismiss();
  };

  return (
    <div
      className={`
        fixed top-6 right-6 w-80 bg-white/95 backdrop-blur-md rounded-lg shadow-xl border 
        ${getNotificationBgColor(notification.type)} 
        cursor-pointer transform transition-all duration-300 ease-out z-[99998]
        ${isVisible && !isLeaving ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      `}
      onClick={handleClick}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Avatar or Icon */}
          <div className="flex-shrink-0">
            {notification.avatar ? (
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                {notification.avatar}
              </div>
            ) : (
              <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm ${getNotificationAccentColor(notification.type)}`}>
                {getNotificationIcon(notification)}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">
                  {notification.title}
                </p>
                <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                  {notification.content}
                </p>
                <p className="text-xs text-gray-500">
                  {format(notification.timestamp, "HH:mm")}
                </p>
              </div>
              
              {/* Close Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDismiss();
                }}
                className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 -mt-1 -mr-1"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Progress bar for auto-dismiss */}
        <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-[5000ms] ease-linear ${
              isVisible && !isLeaving ? 'w-0' : 'w-full'
            } ${
              notification.type === 'message' ? 'bg-blue-400' :
              notification.type === 'warning' ? 'bg-orange-400' :
              notification.type === 'success' ? 'bg-green-400' :
              notification.type === 'info' ? 'bg-purple-400' :
              'bg-gray-400'
            }`}
          />
        </div>
      </div>
    </div>
  );
}