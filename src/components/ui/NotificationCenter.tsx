"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "./button";
import { Badge } from "./badge";
import { 
  Bell, 
  X, 
  User, 
  MessageCircle, 
  AlertCircle, 
  CheckCircle, 
  Info,
  Settings,
  Download,
  Upload,
  Shield,
  HardDrive
} from "lucide-react";
import { format } from "date-fns";

export interface Notification {
  id: string;
  type: 'message' | 'system' | 'warning' | 'success' | 'info';
  title: string;
  content: string;
  timestamp: Date;
  read: boolean;
  avatar?: string;
  sender?: string;
  icon?: React.ReactNode;
}

interface NotificationCenterProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onClearAll: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

// Mock notification templates
export const mockNotificationTemplates = [
  {
    type: 'message' as const,
    senders: [
      { name: 'Alex Johnson', avatar: '👨‍💻' },
      { name: 'Sarah Wilson', avatar: '👩‍💼' },
      { name: 'Mike Chen', avatar: '👨‍🔬' },
      { name: 'Emma Davis', avatar: '👩‍🎨' },
      { name: 'David Brown', avatar: '👨‍🏫' },
      { name: 'Lisa Garcia', avatar: '👩‍⚕️' }
    ],
    messages: [
      'Hey, can you check the latest file upload?',
      'The backup process is completed successfully.',
      'I need help with the user permissions.',
      'Could you review the latest analytics report?',
      'The server maintenance is scheduled for tonight.',
      'New shared folder has been created.',
      'Please update your profile information.',
      'The security scan found no issues.',
      'File synchronization is in progress.',
      'Your storage quota is almost full.'
    ]
  },
  {
    type: 'system' as const,
    titles: [
      'System Update Available',
      'Backup Completed',
      'Storage Warning',
      'Network Status',
      'Security Alert',
      'Service Started',
      'Maintenance Mode',
      'File Sync Complete'
    ],
    contents: [
      'A new system update is available for installation.',
      'Your scheduled backup has completed successfully.',
      'Storage space is running low on Volume 1.',
      'Network connection has been restored.',
      'Suspicious login attempt detected and blocked.',
      'File sharing service has started successfully.',
      'System will enter maintenance mode in 1 hour.',
      'All files have been synchronized successfully.'
    ]
  },
  {
    type: 'warning' as const,
    titles: [
      'High CPU Usage',
      'Disk Space Low',
      'Failed Login Attempts',
      'Service Unavailable',
      'Connection Timeout'
    ],
    contents: [
      'CPU usage has exceeded 90% for the last 5 minutes.',
      'Available disk space is below 10% on the main volume.',
      'Multiple failed login attempts detected from IP 192.168.1.100.',
      'File sharing service is temporarily unavailable.',
      'Connection to remote backup server timed out.'
    ]
  },
  {
    type: 'success' as const,
    titles: [
      'Backup Successful',
      'Update Installed',
      'File Upload Complete',
      'Security Scan Clean',
      'Sync Completed'
    ],
    contents: [
      'Weekly backup has been completed successfully.',
      'System update has been installed and activated.',
      'All files have been uploaded to the cloud storage.',
      'Security scan completed with no threats found.',
      'File synchronization has finished successfully.'
    ]
  },
  {
    type: 'info' as const,
    titles: [
      'New Feature Available',
      'Scheduled Maintenance',
      'Usage Statistics',
      'System Health Check',
      'Tip of the Day'
    ],
    contents: [
      'New file preview feature is now available in File Manager.',
      'Scheduled maintenance will occur tonight from 2-4 AM.',
      'Your monthly usage statistics are now available.',
      'System health check completed - all systems normal.',
      'You can use drag and drop to organize desktop icons.'
    ]
  }
];

export const generateRandomNotification = (): Notification => {
  const types = ['message', 'system', 'warning', 'success', 'info'] as const;
  const type = types[Math.floor(Math.random() * types.length)];
  
  let notification: Notification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    title: '',
    content: '',
    timestamp: new Date(),
    read: false
  };

  if (type === 'message') {
    const template = mockNotificationTemplates[0];
    const sender = template.senders[Math.floor(Math.random() * template.senders.length)];
    const message = template.messages[Math.floor(Math.random() * template.messages.length)];
    
    notification.title = sender.name;
    notification.content = message;
    notification.sender = sender.name;
    notification.avatar = sender.avatar;
    notification.icon = <MessageCircle className="w-4 h-4" />;
  } else {
    const templateIndex = type === 'system' ? 1 : type === 'warning' ? 2 : type === 'success' ? 3 : 4;
    const template = mockNotificationTemplates[templateIndex];
    const titleIndex = Math.floor(Math.random() * template.titles.length);
    
    notification.title = template.titles[titleIndex];
    notification.content = template.contents[titleIndex];
    
    // Set appropriate icons
    switch (type) {
      case 'system':
        notification.icon = <Settings className="w-4 h-4" />;
        break;
      case 'warning':
        notification.icon = <AlertCircle className="w-4 h-4" />;
        break;
      case 'success':
        notification.icon = <CheckCircle className="w-4 h-4" />;
        break;
      case 'info':
        notification.icon = <Info className="w-4 h-4" />;
        break;
    }
  }

  return notification;
};

const getNotificationIcon = (notification: Notification) => {
  if (notification.icon) return notification.icon;
  
  switch (notification.type) {
    case 'message':
      return <MessageCircle className="w-4 h-4" />;
    case 'system':
      return <Settings className="w-4 h-4" />;
    case 'warning':
      return <AlertCircle className="w-4 h-4" />;
    case 'success':
      return <CheckCircle className="w-4 h-4" />;
    case 'info':
      return <Info className="w-4 h-4" />;
    default:
      return <Bell className="w-4 h-4" />;
  }
};

const getNotificationColor = (type: Notification['type']) => {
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

export function NotificationCenter({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearAll,
  isOpen,
  onToggle
}: NotificationCenterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter(n => !n.read).length;

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (isOpen) {
          onToggle();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onToggle]);

  return (
    <div ref={containerRef} className="relative">
      {/* Bell Icon */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggle}
        className="relative text-white hover:bg-white/20 h-9 w-9 p-0"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-5"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Notification Center Popup */}
      {isOpen && (
        <div className="absolute top-12 right-0 w-80 max-h-96 bg-white/95 backdrop-blur-md rounded-lg shadow-xl border border-white/30 z-[99999] overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <p className="text-sm text-gray-500">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </p>
            </div>
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAllAsRead}
                  className="text-xs h-7"
                >
                  Mark all read
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="text-xs h-7"
              >
                Clear all
              </Button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center">
                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      !notification.read ? 'bg-blue-50/50' : ''
                    }`}
                    onClick={() => !notification.read && onMarkAsRead(notification.id)}
                  >
                    <div className="flex gap-3">
                      {/* Avatar or Icon */}
                      <div className="flex-shrink-0">
                        {notification.avatar ? (
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm">
                            {notification.avatar}
                          </div>
                        ) : (
                          <div className={`w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center ${getNotificationColor(notification.type)}`}>
                            {getNotificationIcon(notification)}
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {notification.title}
                            </p>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {notification.content}
                            </p>
                            <p className="text-xs text-gray-400 mt-2">
                              {format(notification.timestamp, "MMM dd, HH:mm")}
                            </p>
                          </div>
                          
                          {/* Actions */}
                          <div className="flex items-center gap-1 ml-2">
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full" />
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteNotification(notification.id);
                              }}
                              className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}