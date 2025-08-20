"use client";

import { WindowState } from "./Desktop";
import { Clock } from "./Clock";
import { Menu, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationCenter } from "@/components/ui/NotificationCenter";
import { useNotifications } from "@/contexts/NotificationContext";
import { useState } from "react";

interface MobileTaskbarProps {
  windows: WindowState[];
  onWindowClick: (windowId: string) => void;
  onAppDrawerToggle: () => void;
}

export function MobileTaskbar({ windows, onWindowClick, onAppDrawerToggle }: MobileTaskbarProps) {
  const openWindows = windows.filter(w => w.isOpen && !w.isMinimized);
  const hasOpenWindows = openWindows.length > 0;
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll
  } = useNotifications();

  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 bg-black/60 backdrop-blur-xl border-t border-white/20 flex items-center px-4 shadow-lg shadow-black/30">
      {/* Navigation Controls */}
      <div className="flex items-center gap-2">
        {hasOpenWindows ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20 h-10 w-10 p-0"
            onClick={() => {
              if (openWindows.length > 0) {
                const lastWindow = openWindows[openWindows.length - 1];
                onWindowClick(lastWindow.id);
              }
            }}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20 h-10 w-10 p-0"
          >
            <Home className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* Center - Running Apps or Recent Apps Button */}
      <div className="flex-1 flex justify-center">
        {hasOpenWindows ? (
          <div className="flex items-center gap-2 max-w-xs overflow-x-auto">
            {openWindows.slice(-3).map((window) => {
              const Icon = window.icon;
              return (
                <button
                  key={window.id}
                  onClick={() => onWindowClick(window.id)}
                  className="flex-shrink-0 w-10 h-10 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                >
                  <Icon className="w-5 h-5 text-white" />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="w-12 h-1 bg-white/30 rounded-full"></div>
        )}
      </div>

      {/* Right Side - Notifications, Menu and Clock */}
      <div className="flex items-center gap-2">
        <NotificationCenter
          notifications={notifications}
          onMarkAsRead={markAsRead}
          onMarkAllAsRead={markAllAsRead}
          onDeleteNotification={deleteNotification}
          onClearAll={clearAll}
          isOpen={isNotificationOpen}
          onToggle={() => setIsNotificationOpen(!isNotificationOpen)}
        />
        <Clock />
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 h-10 w-10 p-0"
          onClick={onAppDrawerToggle}
        >
          <Menu className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}