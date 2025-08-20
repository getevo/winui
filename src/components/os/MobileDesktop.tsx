"use client";

import { useState } from "react";
import { WindowManager } from "./WindowManager";
import { MobileTaskbar } from "./MobileTaskbar";
import { DesktopIcon } from "./DesktopIcon";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { WindowState } from "./Desktop";
import { 
  Files, 
  Users, 
  BarChart3, 
  MessageCircle, 
  Settings,
  Monitor,
  Music,
  Image as ImageIcon,
  HardDrive,
  Download,
  Folder,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function MobileDesktop() {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [nextZIndex, setNextZIndex] = useState(1000);
  const [isAppDrawerOpen, setIsAppDrawerOpen] = useState(false);

  const desktopApps = [
    { id: "file-manager", icon: Files, label: "File Manager", component: () => import("../../app/files/FileManagerContent") },
    { id: "security-manager", icon: Users, label: "Security Manager", component: () => import("../../app/users/UsersContent") },
    { id: "task-manager", icon: BarChart3, label: "Task Manager", component: () => import("../../app/analytics/AnalyticsContent") },
    { id: "support", icon: MessageCircle, label: "Support", component: () => import("../../app/support/SupportContent") },
    { id: "video-center", icon: Monitor, label: "Video Center", component: null },
    { id: "netdisk-tools", icon: HardDrive, label: "Netdisk Tools", component: null },
    { id: "control-panel", icon: Settings, label: "Control Panel", component: null },
    { id: "music", icon: Music, label: "Music", component: null },
    { id: "storage-manager", icon: HardDrive, label: "Storage Manager", component: null },
    { id: "photos", icon: ImageIcon, label: "Photos", component: null },
    { id: "downloads", icon: Download, label: "Downloads", component: null },
    { id: "online-document", icon: Folder, label: "Online Document", component: null },
  ];

  const openWindow = async (appId: string) => {
    const app = desktopApps.find(a => a.id === appId);
    if (!app || !app.component) return;

    const existingWindow = windows.find(w => w.id === appId);
    if (existingWindow) {
      setWindows(prev => prev.map(w => 
        w.id === appId 
          ? { ...w, isMinimized: false, zIndex: nextZIndex }
          : w
      ));
      setNextZIndex(prev => prev + 1);
      setIsAppDrawerOpen(false);
      return;
    }

    // Mobile windows take full screen by default
    const newWindow: WindowState = {
      id: appId,
      title: app.label,
      icon: app.icon,
      component: (await app.component!()).default,
      isOpen: true,
      isMinimized: false,
      isMaximized: false, // Not maximized, just fullscreen sized
      position: { x: 0, y: 0 },
      size: { width: window.innerWidth, height: window.innerHeight - 60 }, // Account for mobile taskbar
      zIndex: nextZIndex,
    };

    setWindows(prev => [...prev, newWindow]);
    setNextZIndex(prev => prev + 1);
    setIsAppDrawerOpen(false);
  };

  const closeWindow = (windowId: string) => {
    setWindows(prev => prev.filter(w => w.id !== windowId));
  };

  const minimizeWindow = (windowId: string) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId ? { ...w, isMinimized: true } : w
    ));
  };

  const maximizeWindow = (windowId: string) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId 
        ? { 
            ...w, 
            isMaximized: !w.isMaximized,
            position: w.isMaximized ? { x: 20, y: 60 } : { x: 0, y: 0 },
            size: w.isMaximized 
              ? { width: window.innerWidth - 40, height: window.innerHeight - 120 }
              : { width: window.innerWidth, height: window.innerHeight - 60 }
          } 
        : w
    ));
  };

  const focusWindow = (windowId: string) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId ? { ...w, zIndex: nextZIndex } : w
    ));
    setNextZIndex(prev => prev + 1);
  };

  const updateWindowPosition = (windowId: string, position: { x: number; y: number }) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId ? { ...w, position } : w
    ));
  };

  const updateWindowSize = (windowId: string, size: { width: number; height: number }) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId ? { ...w, size } : w
    ));
  };

  return (
    <NotificationProvider>
    <div className="h-screen overflow-hidden relative">
      {/* Mobile Desktop Background */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-gray-900 via-slate-900 to-black"
        style={{
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(139, 92, 246, 0.3) 0%, transparent 50%)
          `
        }}
      />

      {/* Quick Access Icons on Home Screen */}
      <div className="absolute inset-0 p-6 pb-20">
        <div className="grid grid-cols-4 gap-4 auto-rows-min">
          {desktopApps.slice(0, 8).map((app) => (
            <DesktopIcon
              key={app.id}
              icon={app.icon}
              label={app.label}
              onClick={() => openWindow(app.id)}
              disabled={!app.component}
            />
          ))}
        </div>
      </div>

      {/* App Drawer */}
      {isAppDrawerOpen && (
        <div className="absolute inset-0 bg-black/50 z-[2000]" onClick={() => setIsAppDrawerOpen(false)}>
          <div 
            className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md rounded-t-2xl p-6 max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Handle */}
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6"></div>
            
            {/* Close Button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4"
              onClick={() => setIsAppDrawerOpen(false)}
            >
              <X className="w-5 h-5" />
            </Button>

            {/* All Apps Grid */}
            <div className="grid grid-cols-4 gap-4">
              {desktopApps.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col items-center p-3 rounded-lg active:bg-gray-100 transition-colors"
                  onClick={() => openWindow(app.id)}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 ${
                    app.component 
                      ? "bg-gradient-to-br from-blue-500 to-purple-600" 
                      : "bg-gray-300"
                  }`}>
                    <app.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs text-center leading-tight text-gray-700">
                    {app.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Window Manager */}
      <WindowManager
        windows={windows}
        onClose={closeWindow}
        onMinimize={minimizeWindow}
        onMaximize={maximizeWindow}
        onFocus={focusWindow}
        onUpdatePosition={updateWindowPosition}
        onUpdateSize={updateWindowSize}
        isMobile={true}
      />

      {/* Mobile Taskbar */}
      <MobileTaskbar
        windows={windows}
        onWindowClick={(windowId) => {
          const window = windows.find(w => w.id === windowId);
          if (window?.isMinimized) {
            setWindows(prev => prev.map(w => 
              w.id === windowId ? { ...w, isMinimized: false, zIndex: nextZIndex } : w
            ));
            setNextZIndex(prev => prev + 1);
          } else {
            focusWindow(windowId);
          }
        }}
        onAppDrawerToggle={() => setIsAppDrawerOpen(!isAppDrawerOpen)}
      />
    </div>
    </NotificationProvider>
  );
}