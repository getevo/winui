"use client";

import React, { useEffect, useState } from "react";
import { Button } from "./button";
import { X, Bell, AlertCircle, CheckCircle, Info, MessageCircle, Settings } from "lucide-react";

interface PopupNotificationProps {
  id: string;
  type: 'message' | 'system' | 'warning' | 'success' | 'info';
  title: string;
  message: string;
  onDismiss: (id: string) => void;
  onMarkAsRead: (id: string) => void;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'message':
      return <MessageCircle className="w-5 h-5" />;
    case 'system':
      return <Settings className="w-5 h-5" />;
    case 'warning':
      return <AlertCircle className="w-5 h-5" />;
    case 'success':
      return <CheckCircle className="w-5 h-5" />;
    case 'info':
      return <Info className="w-5 h-5" />;
    default:
      return <Bell className="w-5 h-5" />;
  }
};

const getNotificationColors = (type: string) => {
  switch (type) {
    case 'message':
      return {
        bg: 'bg-blue-50 border-blue-200',
        icon: 'text-blue-600',
        progress: 'bg-blue-400'
      };
    case 'system':
      return {
        bg: 'bg-gray-50 border-gray-200',
        icon: 'text-gray-600',
        progress: 'bg-gray-400'
      };
    case 'warning':
      return {
        bg: 'bg-orange-50 border-orange-200',
        icon: 'text-orange-600',
        progress: 'bg-orange-400'
      };
    case 'success':
      return {
        bg: 'bg-green-50 border-green-200',
        icon: 'text-green-600',
        progress: 'bg-green-400'
      };
    case 'info':
      return {
        bg: 'bg-purple-50 border-purple-200',
        icon: 'text-purple-600',
        progress: 'bg-purple-400'
      };
    default:
      return {
        bg: 'bg-gray-50 border-gray-200',
        icon: 'text-gray-600',
        progress: 'bg-gray-400'
      };
  }
};

export function PopupNotification({ id, type, title, message, onDismiss, onMarkAsRead }: PopupNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const colors = getNotificationColors(type);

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
      onDismiss(id);
    }, 300);
  };

  const handleClick = () => {
    onMarkAsRead(id);
    handleDismiss();
  };

  return (
    <div
      className={`
        fixed bottom-20 right-1 w-96 bg-gray-100 border border-gray-300 rounded-xl shadow-xl
        cursor-pointer transform transition-all duration-300 ease-out z-[999998]
        ${isVisible && !isLeaving ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      `}
      onClick={handleClick}
      style={{ zIndex: 999998 }}
    >
      {console.log('Rendering popup notification:', { id, title, isVisible, isLeaving })}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="flex-shrink-0">
            <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm ${colors.icon}`}>
              {getNotificationIcon(type)}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">
                  {title}
                </p>
                <p className="text-sm text-gray-700 line-clamp-2">
                  {message}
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

      </div>
    </div>
  );
}