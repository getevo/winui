"use client";

import { cn } from "@/lib/utils";
import { WindowState } from "./Desktop";
import { Clock } from "./Clock";
import { getColorFromText, getColorWithOpacity, getContrastingIconColor, getDarkerColor, isColorDark } from "@/lib/colorPalette";
import { SimpleNotificationCenter } from "@/components/ui/SimpleNotificationCenter";
import { UserProfileMenu } from "@/components/ui/UserProfileMenu";
import { useState, useEffect, useRef } from "react";
import { Maximize, Minimize, Search } from "lucide-react";

interface TaskbarProps {
  windows: WindowState[];
  onWindowClick: (windowId: string) => void;
  onShowDesktop: () => void;
  onOpenSearch: () => void;
  onShowLogin: () => void;
  onLock: () => void;
  onOpenProfile: () => void;
  onOpenLoginHistory: () => void;
}

export function Taskbar({ windows, onWindowClick, onShowDesktop, onOpenSearch, onShowLogin, onLock, onOpenProfile, onOpenLoginHistory }: TaskbarProps) {
  const openWindows = windows.filter(w => w.isOpen);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [userMenuPosition, setUserMenuPosition] = useState({ x: 0, y: 0 });
  const userButtonRef = useRef<HTMLButtonElement>(null);

  // Check fullscreen status on mount and when it changes
  useEffect(() => {
    const checkFullscreen = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    checkFullscreen();
    document.addEventListener('fullscreenchange', checkFullscreen);
    
    return () => {
      document.removeEventListener('fullscreenchange', checkFullscreen);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
    }
  };

  const handleUserButtonClick = (e: React.MouseEvent) => {
    console.log('User button clicked, current menu state:', isUserMenuOpen);
    if (userButtonRef.current) {
      const rect = userButtonRef.current.getBoundingClientRect();
      setUserMenuPosition({
        x: rect.right,
        y: rect.top
      });
    }
    setIsUserMenuOpen(!isUserMenuOpen);
    console.log('Menu state will change to:', !isUserMenuOpen);
  };


  return (
    <div className="absolute bottom-0 left-0 right-0 h-12 bg-white/15 backdrop-blur-xl border-t border-white/30 flex items-center px-4 shadow-lg shadow-black/30">
      {/* Start Menu Button */}
      <div className="flex items-center gap-6">
        <button className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200 flex items-center justify-center group">
          <div className="w-5 h-5 grid grid-cols-2 gap-1">
            <div className="bg-white rounded-sm group-hover:bg-blue-300 transition-colors"></div>
            <div className="bg-white rounded-sm group-hover:bg-blue-300 transition-colors"></div>
            <div className="bg-white rounded-sm group-hover:bg-blue-300 transition-colors"></div>
            <div className="bg-white rounded-sm group-hover:bg-blue-300 transition-colors"></div>
          </div>
        </button>
      </div>

      {/* Running Applications */}
      <div className="flex-1 flex items-center justify-center gap-2 px-6">
        {openWindows.map((window) => {
          const Icon = window.icon;
          const baseColor = getColorFromText(window.appId || window.title);
          
          // Create better contrast for icon containers
          const isDark = isColorDark(baseColor);
          const iconBgColor = isDark 
            ? getColorWithOpacity(baseColor, 0.25) // Lighter for dark colors
            : getColorWithOpacity(getDarkerColor(baseColor, 0.4), 0.3); // Darker for light colors
          const iconBgHoverColor = isDark
            ? getColorWithOpacity(baseColor, 0.4) // More opacity on hover for dark colors
            : getColorWithOpacity(getDarkerColor(baseColor, 0.3), 0.4); // Darker + more opacity for light colors
            
          // Ensure icon has good contrast against its background
          const iconColor = isDark ? '#FFFFFF' : getDarkerColor(baseColor, 0.6);
          
          return (
            <button
              key={window.id}
              onClick={() => onWindowClick(window.id)}
              className={cn(
                "group relative flex items-center gap-3 px-4 py-2 rounded-sm transition-all duration-300 min-w-[160px] max-w-[220px]",
                window.isMinimized 
                  ? "bg-white/8 hover:bg-white/15 border border-white/10" 
                  : "bg-white/20 hover:bg-white/30 border border-white/25 shadow-lg"
              )}
            >
              {/* App Icon Container */}
              <div 
                className="w-6 h-6 rounded-sm flex items-center justify-center flex-shrink-0 transition-all duration-200 shadow-sm border border-white/10"
                style={{
                  backgroundColor: window.isMinimized ? iconBgColor : iconBgColor,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = iconBgHoverColor;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = iconBgColor;
                }}
              >
                <Icon 
                  className="w-4 h-4 drop-shadow-sm" 
                  style={{ color: iconColor }}
                />
              </div>
              
              {/* App Title */}
              <span className="text-xs font-medium text-white/95 truncate group-hover:text-white transition-colors">
                {window.title}
              </span>

            </button>
          );
        })}
      </div>

      {/* System Tray */}
      <div className="flex items-center gap-2">
        {/* Search Icon */}
        <button 
          onClick={onOpenSearch}
          className="p-2 rounded hover:bg-white/15 transition-all duration-200"
          title="Search"
        >
          <Search className="w-4 h-4 text-white/90" />
        </button>

        {/* Notifications */}
        <SimpleNotificationCenter
          isOpen={isNotificationOpen}
          onToggle={() => setIsNotificationOpen(!isNotificationOpen)}
        />

        {/* Clock */}
        <Clock />

        {/* Fullscreen Toggle Button */}
        <button 
          onClick={toggleFullscreen}
          className="p-2 rounded hover:bg-white/15 transition-all duration-200"
          title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          {isFullscreen ? (
            <Minimize className="w-4 h-4 text-white/90" />
          ) : (
            <Maximize className="w-4 h-4 text-white/90" />
          )}
        </button>

        {/* User Menu */}
        <button 
          ref={userButtonRef}
          onClick={handleUserButtonClick}
          className="p-2 rounded hover:bg-white/15 transition-all duration-200"
        >
          <div className="w-6 h-6 rounded bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shadow-sm">
            <span className="text-xs text-white font-medium">JD</span>
          </div>
        </button>

        {/* Show Desktop Button */}
        <button 
          onClick={onShowDesktop}
          className="ml-2 w-3 h-8 bg-white/5 hover:bg-white/15 border-l border-white/10 transition-all duration-200 flex items-center justify-center group"
          title="Show desktop"
        >
          <div className="w-1 h-4 bg-white/30 group-hover:bg-white/60 transition-colors"></div>
        </button>
      </div>

      {/* User Profile Menu */}
      <UserProfileMenu
        isOpen={isUserMenuOpen}
        onClose={() => setIsUserMenuOpen(false)}
        position={userMenuPosition}
        onLogout={onShowLogin}
        onLock={onLock}
        onOpenProfile={onOpenProfile}
        onOpenLoginHistory={onOpenLoginHistory}
      />
    </div>
  );
}