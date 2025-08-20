"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "./button";
import { Badge } from "./badge";
import { Bell, X, MessageCircle, AlertCircle, CheckCircle, Info, Settings, MoreHorizontal } from "lucide-react";
import { PopupNotification } from "./PopupNotification";

interface SimpleNotification {
  id: string;
  type: 'message' | 'system' | 'warning' | 'success' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  sender?: string;
}

interface SimpleNotificationCenterProps {
  isOpen: boolean;
  onToggle: () => void;
}

// Mock notification templates for random generation
const notificationTemplates = {
  message: {
    senders: [
      { name: 'Alex Johnson', emoji: '👨‍💻' },
      { name: 'Sarah Wilson', emoji: '👩‍💼' },
      { name: 'Mike Chen', emoji: '👨‍🔬' },
      { name: 'Emma Davis', emoji: '👩‍🎨' },
      { name: 'David Brown', emoji: '👨‍🏫' },
      { name: 'Lisa Garcia', emoji: '👩‍⚕️' },
      { name: 'Tom Anderson', emoji: '👨‍🔧' },
      { name: 'Anna Martinez', emoji: '👩‍💼' }
    ],
    messages: [
      'Hey, can you check the latest file upload?',
      'The backup process is completed successfully.',
      'I need help with the user permissions.',
      'Could you review the latest analytics report?',
      'New shared folder has been created.',
      'Please update your profile information.',
      'File synchronization is in progress.',
      'Can you help me with storage quota?',
      'The server response time looks good today.',
      'I uploaded the presentation files.',
      'Quick question about the API documentation.',
      'Thanks for fixing the login issue!'
    ]
  },
  system: {
    titles: [
      'System Update Available',
      'Backup Completed',
      'Storage Warning',
      'Network Status',
      'Service Started',
      'Maintenance Complete',
      'File Sync Complete',
      'Database Optimized',
      'Cache Cleared',
      'SSL Certificate Renewed'
    ],
    contents: [
      'A new system update is available for installation.',
      'Your scheduled backup has completed successfully.',
      'Storage space is running low on Volume 1.',
      'Network connection has been restored.',
      'File sharing service has started successfully.',
      'System maintenance has been completed.',
      'All files have been synchronized successfully.',
      'Database optimization process finished.',
      'System cache has been cleared successfully.',
      'SSL certificate has been automatically renewed.'
    ]
  },
  warning: {
    titles: [
      'High CPU Usage',
      'Disk Space Low',
      'Failed Login Attempts',
      'Service Unavailable',
      'Connection Timeout',
      'Memory Usage High',
      'Temperature Alert',
      'Permission Denied'
    ],
    contents: [
      'CPU usage has exceeded 90% for the last 5 minutes.',
      'Available disk space is below 10% on the main volume.',
      'Multiple failed login attempts detected.',
      'File sharing service is temporarily unavailable.',
      'Connection to remote backup server timed out.',
      'System memory usage is above 85%.',
      'Server temperature is higher than normal.',
      'Access denied to protected system files.'
    ]
  },
  success: {
    titles: [
      'Backup Successful',
      'Update Installed',
      'File Upload Complete',
      'Security Scan Clean',
      'Sync Completed',
      'Task Completed',
      'Export Finished',
      'Installation Success'
    ],
    contents: [
      'Weekly backup has been completed successfully.',
      'System update has been installed and activated.',
      'All files have been uploaded to cloud storage.',
      'Security scan completed with no threats found.',
      'File synchronization has finished successfully.',
      'Scheduled maintenance task completed.',
      'Data export has been completed successfully.',
      'New application installed successfully.'
    ]
  },
  info: {
    titles: [
      'New Feature Available',
      'Scheduled Maintenance',
      'Usage Statistics',
      'System Health Check',
      'Tip of the Day',
      'Performance Report',
      'Update Reminder',
      'Storage Analytics'
    ],
    contents: [
      'New file preview feature is now available.',
      'Scheduled maintenance will occur tonight from 2-4 AM.',
      'Your monthly usage statistics are now available.',
      'System health check completed - all systems normal.',
      'You can use drag and drop to organize desktop icons.',
      'System performance has improved by 15% this week.',
      'Please restart your system to apply pending updates.',
      'Storage usage analytics report is ready for review.'
    ]
  }
};

const generateRandomNotification = (): SimpleNotification => {
  const types: Array<'message' | 'system' | 'warning' | 'success' | 'info'> = ['message', 'system', 'warning', 'success', 'info'];
  const type = types[Math.floor(Math.random() * types.length)];
  
  let notification: SimpleNotification = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    title: '',
    message: '',
    timestamp: new Date(),
    read: false
  };

  if (type === 'message') {
    const template = notificationTemplates.message;
    const sender = template.senders[Math.floor(Math.random() * template.senders.length)];
    const message = template.messages[Math.floor(Math.random() * template.messages.length)];
    
    notification.title = sender.name;
    notification.message = message;
    notification.sender = sender.name;
  } else {
    const template = notificationTemplates[type];
    const titleIndex = Math.floor(Math.random() * template.titles.length);
    
    notification.title = template.titles[titleIndex];
    notification.message = template.contents[titleIndex];
  }

  return notification;
};

const initialNotifications: SimpleNotification[] = [
  {
    id: '1',
    type: 'system',
    title: 'System Update',
    message: 'A new system update is available for installation.',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: false
  },
  {
    id: '2',
    type: 'success', 
    title: 'Backup Complete',
    message: 'Your scheduled backup has completed successfully.',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: false
  },
  {
    id: '3',
    type: 'message',
    title: 'John Doe',
    message: 'You have received a new message from John Doe.',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: true,
    sender: 'John Doe'
  }
];

export function SimpleNotificationCenter({ isOpen, onToggle }: SimpleNotificationCenterProps) {
  const [notifications, setNotifications] = useState<SimpleNotification[]>(initialNotifications);
  const [popupNotifications, setPopupNotifications] = useState<SimpleNotification[]>([]);
  const [showPopups, setShowPopups] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter(n => !n.read).length;
  const timerRef = useRef<NodeJS.Timeout>();

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (isOpen) {
          onToggle();
        }
        if (showMenu) {
          setShowMenu(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onToggle, showMenu]);

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
    setPopupNotifications([]);
  };

  const addNewNotification = (notification: SimpleNotification) => {
    console.log('Adding new notification:', notification);
    setNotifications(prev => [notification, ...prev]);
    
    // Add to popup queue if popups are enabled
    if (showPopups) {
      console.log('Adding to popup queue, showPopups:', showPopups);
      setPopupNotifications(prev => {
        const newQueue = [...prev, notification];
        console.log('New popup queue:', newQueue);
        return newQueue;
      });
    }
  };

  const dismissPopup = (id: string) => {
    setPopupNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handlePopupClick = (id: string) => {
    markAsRead(id);
    dismissPopup(id);
  };

  const scheduleNextNotification = () => {
    // Random interval between 10-30 seconds
    const interval = Math.random() * 20000 + 10000; // 10000ms to 30000ms
    
    timerRef.current = setTimeout(() => {
      const newNotification = generateRandomNotification();
      addNewNotification(newNotification);
      scheduleNextNotification(); // Schedule the next one
    }, interval);
  };

  // Start the notification generation when component mounts
  useEffect(() => {
    scheduleNextNotification();
    
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Stop/start popup generation when toggle changes
  useEffect(() => {
    if (!showPopups) {
      setPopupNotifications([]);
    }
  }, [showPopups]);

  // Handle notification hub fade in/out animations
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      // Small delay to ensure DOM element is rendered before animation
      setTimeout(() => setIsVisible(true), 10);
    } else {
      setIsVisible(false);
      // Close the context menu when notification center closes
      setShowMenu(false);
      // Wait for fade out animation to complete before removing from DOM
      setTimeout(() => setShouldRender(false), 300);
    }
  }, [isOpen]);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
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

  const getNotificationColor = (type: string) => {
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
      {shouldRender && (
        <div className={`fixed bottom-16 right-4 w-[480px] max-h-[600px] bg-white/95 backdrop-blur-md border border-white/30 rounded-xl shadow-2xl z-[999999] overflow-hidden transition-all duration-300 ease-out transform ${
          isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'
        }`}>
          {/* Header */}
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Notifications</h3>
              <p className="text-base text-gray-500">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </p>
            </div>
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMenu(!showMenu)}
                className="text-sm h-9 w-9 p-0 hover:bg-gray-100"
                title="Menu"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
              
              {/* Dropdown Menu */}
              {showMenu && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-[1000000]">
                  <div className="py-2">
                    {/* Notification Toggle Switch */}
                    <div className="px-4 py-2 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Popup Notifications</span>
                        <button
                          onClick={() => setShowPopups(!showPopups)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 ${
                            showPopups ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                          title={showPopups ? "Turn off popup notifications" : "Turn on popup notifications"}
                        >
                          <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform duration-200 ${
                              showPopups ? 'translate-x-5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                    
                    <div className="border-t border-gray-100 my-1"></div>
                    
                    {/* Mark all read */}
                    {unreadCount > 0 && (
                      <button
                        onClick={() => {
                          markAllAsRead();
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Mark all read
                      </button>
                    )}
                    
                    {/* Clear all */}
                    <button
                      onClick={() => {
                        clearAll();
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Clear all
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-[500px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-base">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                      !notification.read ? 'bg-blue-50/50' : ''
                    }`}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                  >
                    <div className="flex gap-3">
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        <div className={`w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center ${
                          getNotificationColor(notification.type)
                        }`}>
                          {getNotificationIcon(notification.type)}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {notification.title}
                            </p>
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {formatTime(notification.timestamp)}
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
                                deleteNotification(notification.id);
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
      
      {/* Popup Notifications */}
      {console.log('Rendering popup notifications container, count:', popupNotifications.length)}
      <div className="fixed bottom-16 right-0 z-[999998] pointer-events-none">
        <div className="flex flex-col-reverse gap-3 p-6 pointer-events-auto">
          {popupNotifications.slice(0, 3).map((notification, index) => {
            console.log('Rendering popup for notification:', notification.id, index);
            return (
              <div 
                key={notification.id}
                style={{ transform: `translateY(-${index * 8}px)` }}
              >
                <PopupNotification
                  id={notification.id}
                  type={notification.type}
                  title={notification.title}
                  message={notification.message}
                  onDismiss={dismissPopup}
                  onMarkAsRead={handlePopupClick}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}