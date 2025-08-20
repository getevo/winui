"use client";

import React, { useState, useEffect, useCallback, useMemo, memo, useRef } from "react";
import { WindowManager } from "./WindowManager";
import { Taskbar } from "./Taskbar";
import { MobileDesktop } from "./MobileDesktop";
import { DesktopIcon } from "./DesktopIcon";
import { LoginModal } from "../ui/LoginModal";
import { SearchModal } from "../ui/SearchModal";
import { LockScreenModal } from "../ui/LockScreenModal";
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
  LogIn,
  User as UserIcon,
  Book
} from "lucide-react";
// Define User interface locally to avoid database import on client
interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  role: string;
  status: string;
  avatar?: string;
}
import { NotificationProvider } from "@/contexts/NotificationContext";

export interface WindowState {
  id: string;
  appId: string; // Track which app this window belongs to
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  component: React.ComponentType;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  originalPosition?: { x: number; y: number };
  originalSize?: { width: number; height: number };
  zIndex: number;
}

export interface IconGridPosition {
  id: string;
  gridX: number;
  gridY: number;
}

export interface DragState {
  isDragging: boolean;
  draggedIcon?: string;
  dragOffset: { x: number; y: number };
  mousePosition: { x: number; y: number };
}

export interface DesktopApp {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  component: (() => Promise<{ default: React.ComponentType }>) | null;
  isSpecial?: boolean;
}

// DesktopIcon wrapper to prevent re-renders
const MemoizedDesktopIcon = function MemoizedDesktopIcon({
  app,
  iconPosition,
  isDraggedIcon,
  onDragStart,
  openWindow,
  badge
}: {
  app: DesktopApp;
  iconPosition: IconGridPosition;
  isDraggedIcon: boolean;
  onDragStart: (iconId: string, event: React.MouseEvent) => void;
  openWindow: (appId: string) => void;
  badge?: number;
}) {
  return (
    <div
      style={{
        gridColumn: iconPosition.gridX + 1,
        gridRow: iconPosition.gridY + 1,
        opacity: isDraggedIcon ? 0.5 : 1
      }}
    >
      <DesktopIcon
        icon={app.icon}
        label={app.label}
        onClick={() => openWindow(app.id)}
        disabled={!app.component && !app.isSpecial}
        onDragStart={(e) => onDragStart(app.id, e)}
        badge={badge}
      />
    </div>
  );
};

// Drag ghost component
const MemoizedDragGhost = function MemoizedDragGhost({
  dragState,
  draggedApp,
  badge
}: {
  dragState: DragState;
  draggedApp: DesktopApp | undefined;
  badge?: number;
}) {
  if (!dragState.isDragging || !dragState.draggedIcon || !draggedApp) {
    return null;
  }

  return (
    <div
      className="fixed pointer-events-none z-50"
      style={{
        left: dragState.mousePosition.x - dragState.dragOffset.x,
        top: dragState.mousePosition.y - dragState.dragOffset.y,
        transform: 'rotate(5deg) scale(1.05)',
        filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))'
      }}
    >
      <DesktopIcon
        icon={draggedApp.icon}
        label={draggedApp.label}
        onClick={() => {}}
        disabled={false}
        isGhost={true}
        badge={badge}
      />
    </div>
  );
};

export function Desktop() {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [nextZIndex, setNextZIndex] = useState(1000);
  const [isMobile, setIsMobile] = useState(false);
  const [iconPositions, setIconPositions] = useState<IconGridPosition[]>([]);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragOffset: { x: 0, y: 0 },
    mousePosition: { x: 0, y: 0 }
  });
  const [gridSize] = useState({ cols: 12, rows: 8 }); // Grid dimensions
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isLockScreenOpen, setIsLockScreenOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(3); // Mock unread message count
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Double shift key listener for search
  useEffect(() => {
    let shiftKeyCount = 0;
    let shiftTimer: NodeJS.Timeout;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        shiftKeyCount++;
        
        // Clear any existing timer
        if (shiftTimer) {
          clearTimeout(shiftTimer);
        }
        
        // Set a timer to reset the count
        shiftTimer = setTimeout(() => {
          shiftKeyCount = 0;
        }, 500);
        
        // If shift is pressed twice within 500ms, open search
        if (shiftKeyCount === 2) {
          setIsSearchOpen(true);
          shiftKeyCount = 0;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (shiftTimer) {
        clearTimeout(shiftTimer);
      }
    };
  }, []);

  // Simulate new messages coming in every 30 seconds (for demo purposes)
  useEffect(() => {
    const interval = setInterval(() => {
      setUnreadMessages(prev => {
        // Don't add messages if Support window is open
        const supportWindowOpen = windows.some(w => w.appId === "support" && !w.isMinimized);
        if (supportWindowOpen) return prev;
        
        // Random chance to get a new message
        if (Math.random() < 0.3) {
          return prev + 1;
        }
        return prev;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [windows]);
  
  // Track pending window creations to prevent duplicates
  const pendingWindows = useRef<Set<string>>(new Set());
  const debounceTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const desktopApps: DesktopApp[] = [
    { id: "login", icon: LogIn, label: "Login", component: null, isSpecial: true },
    { id: "file-manager", icon: Files, label: "File Manager", component: () => import("../../app/files/FileManagerContent") },
    { id: "video-center", icon: Monitor, label: "Video Center", component: null },
    { id: "netdisk-tools", icon: HardDrive, label: "Netdisk Tools", component: null },
    { id: "settings", icon: Settings, label: "Settings", component: () => import("../../app/settings/SettingsContent") },
    { id: "music", icon: Music, label: "Music", component: null },
    { id: "security-manager", icon: Users, label: "Users", component: () => import("../../app/users/UsersContent") },
    { id: "storage-manager", icon: HardDrive, label: "Storage Manager", component: null },
    { id: "dlna", icon: Monitor, label: "DLNA", component: null },
    { id: "virtual-machine", icon: Monitor, label: "Virtual Machine", component: null },
    { id: "app-center", icon: Folder, label: "App Center", component: null },
    { id: "photos", icon: ImageIcon, label: "Photos", component: null },
    { id: "docker", icon: Monitor, label: "Docker", component: null },
    { id: "log-center", icon: BarChart3, label: "Log Center", component: null },
    { id: "downloads", icon: Download, label: "Downloads", component: null },
    { id: "online-document", icon: Folder, label: "Online Document", component: null },
    { id: "support", icon: MessageCircle, label: "Support", component: () => import("../../app/support/SupportContent") },
    { id: "profile", icon: UserIcon, label: "Profile", component: () => import("../../app/profile/ProfileContent") },
    { id: "knowledge-base", icon: Book, label: "Knowledge Base", component: () => import("../../app/knowledge-base/KnowledgeBaseContent") },
    { id: "sync-backup", icon: HardDrive, label: "Sync & Backup", component: null },
    { id: "task-manager", icon: BarChart3, label: "Task Manager", component: () => import("../../app/analytics/AnalyticsContent") },
    { id: "text-editor", icon: Folder, label: "Text Editor", component: null },
    { id: "universal-search", icon: Settings, label: "Universal Search", component: null },
    { id: "version-manager", icon: Settings, label: "Version Manager", component: null },
  ];

  // localStorage functions
  const saveIconPositions = useCallback((positions: IconGridPosition[]) => {
    localStorage.setItem('desktop-icon-positions', JSON.stringify(positions));
  }, []);

  const loadIconPositions = useCallback((): IconGridPosition[] => {
    try {
      const saved = localStorage.getItem('desktop-icon-positions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }, []);

  // Window size persistence functions
  const saveWindowSize = useCallback((appId: string, size: { width: number; height: number }) => {
    try {
      const savedSizes = localStorage.getItem('window-sizes');
      const sizes = savedSizes ? JSON.parse(savedSizes) : {};
      sizes[appId] = size;
      localStorage.setItem('window-sizes', JSON.stringify(sizes));
    } catch {
      // Silently fail if localStorage is not available
    }
  }, []);

  const loadWindowSize = useCallback((appId: string): { width: number; height: number } | null => {
    try {
      const saved = localStorage.getItem('window-sizes');
      if (!saved) return null;
      const sizes = JSON.parse(saved);
      return sizes[appId] || null;
    } catch {
      return null;
    }
  }, []);

  // Clear localStorage and regenerate positions (for debugging)
  const resetIconPositions = useCallback(() => {
    localStorage.removeItem('desktop-icon-positions');
    const defaultPositions: IconGridPosition[] = desktopApps.map((app, index) => ({
      id: app.id,
      gridX: index % gridSize.cols,
      gridY: Math.floor(index / gridSize.cols)
    }));
    setIconPositions(defaultPositions);
    saveIconPositions(defaultPositions);
  }, [desktopApps, gridSize.cols, saveIconPositions]);

  // Initialize icon positions from localStorage or default grid
  useEffect(() => {
    const savedPositions = loadIconPositions();
    const currentAppIds = new Set(desktopApps.map(app => app.id));
    
    // Filter saved positions to only include current apps and check if we have all apps
    const validSavedPositions = savedPositions.filter(pos => currentAppIds.has(pos.id));
    const hasAllApps = validSavedPositions.length === desktopApps.length;
    
    if (hasAllApps) {
      setIconPositions(validSavedPositions);
    } else {
      // Default grid positions - always regenerate when apps change
      const defaultPositions: IconGridPosition[] = desktopApps.map((app, index) => ({
        id: app.id,
        gridX: index % gridSize.cols,
        gridY: Math.floor(index / gridSize.cols)
      }));
      setIconPositions(defaultPositions);
      saveIconPositions(defaultPositions);
    }
  }, [loadIconPositions, saveIconPositions, gridSize.cols]);

  // Get grid position for an icon
  const getIconGridPosition = useCallback((iconId: string): IconGridPosition => {
    return iconPositions.find(pos => pos.id === iconId) || { id: iconId, gridX: 0, gridY: 0 };
  }, [iconPositions]);

  // Check if grid position is occupied
  const isGridPositionOccupied = useCallback((gridX: number, gridY: number, excludeId?: string): boolean => {
    return iconPositions.some(pos => 
      pos.gridX === gridX && pos.gridY === gridY && pos.id !== excludeId
    );
  }, [iconPositions]);

  // Find nearest available grid position
  const findNearestAvailablePosition = useCallback((targetX: number, targetY: number, excludeId?: string): { gridX: number, gridY: number } => {
    // Try the target position first
    if (!isGridPositionOccupied(targetX, targetY, excludeId)) {
      return { gridX: targetX, gridY: targetY };
    }
    
    // Search in expanding circles around the target
    for (let radius = 1; radius <= Math.max(gridSize.cols, gridSize.rows); radius++) {
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dy = -radius; dy <= radius; dy++) {
          if (Math.abs(dx) === radius || Math.abs(dy) === radius) {
            const newX = Math.max(0, Math.min(gridSize.cols - 1, targetX + dx));
            const newY = Math.max(0, Math.min(gridSize.rows - 1, targetY + dy));
            
            if (!isGridPositionOccupied(newX, newY, excludeId)) {
              return { gridX: newX, gridY: newY };
            }
          }
        }
      }
    }
    
    // Fallback to (0, 0)
    return { gridX: 0, gridY: 0 };
  }, [isGridPositionOccupied, gridSize]);

  const openUserDetailsWindow = useCallback(async (user: User) => {
    const userId = user.id;
    const userName = `${user.firstName} ${user.lastName}`;
    const baseId = `user-details-${userId}`;
    
    // Use functional state update to get the most current windows state
    // and prevent duplicate window creation during rapid double-clicks
    setWindows(prevWindows => {
      // Check if a window for this user is already open in the current state
      const existingWindow = prevWindows.find(w => w.appId === baseId);
      
      if (existingWindow) {
        // If window exists, just bring it to front and restore if minimized
        return prevWindows.map(w => 
          w.id === existingWindow.id 
            ? { ...w, isMinimized: false, zIndex: 9998 }
            : w
        );
      }

      // If no window exists, create a new one
      const windowId = `${baseId}-1`;

      const savedSize = loadWindowSize(windowId);
      const windowWidth = savedSize?.width || Math.min(800, window.innerWidth - 100);
      const windowHeight = savedSize?.height || Math.min(600, window.innerHeight - 100);
      
      // Create a simple wrapper for user details window  
      const WrappedUserDetailsWindow = () => {
        // Import component inside the wrapper to avoid async issues
        const UserDetailsWindow = require('../UserDetailsWindow').default;
        return <UserDetailsWindow userId={userId} />;
      };
      
      // Force an extremely high z-index for user details windows
      const newZIndex = 9999;
      
      const newWindow: WindowState = {
        id: windowId,
        appId: baseId, // Use baseId as appId for user details windows
        title: userName, // Use user's full name instead of "User Details"
        icon: Users,
        component: WrappedUserDetailsWindow,
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
        position: { 
          x: Math.max(20, 120), 
          y: Math.max(20, 70) 
        },
        size: { width: windowWidth, height: windowHeight },
        zIndex: newZIndex,
      };

      return [...prevWindows, newWindow];
    });
    
    setNextZIndex(prev => prev + 101);
  }, [loadWindowSize]);

  const openWindow = useCallback(async (appId: string) => {
    // Handle special login app
    if (appId === "login") {
      setShowLoginModal(true);
      return;
    }

    // Clear unread messages when opening Support app
    if (appId === "support") {
      setUnreadMessages(0);
    }

    const app = desktopApps.find(a => a.id === appId);
    if (!app || !app.component) return;
    
    // Aggressive debouncing: If there's already a pending request for this app, cancel it and start fresh
    if (debounceTimeouts.current.has(appId)) {
      clearTimeout(debounceTimeouts.current.get(appId)!);
      debounceTimeouts.current.delete(appId);
    }
    
    // Check if we're already creating a window for this app
    if (pendingWindows.current.has(appId)) {
      console.log(`Window creation already in progress for ${appId}, skipping duplicate`);
      return;
    }
    
    // Mark this app as having a pending window creation
    pendingWindows.current.add(appId);
    
    // Debounce the actual creation to handle React Strict Mode
    const timeoutId = setTimeout(async () => {
      try {
        // Load component
        const ComponentModule = await app.component!();
        const AppComponent = ComponentModule.default;
        
        // Create wrapper component
        const WrappedComponent = () => {
          if (appId === 'security-manager') {
            const TypedAppComponent = AppComponent as React.ComponentType<{ onOpenUserDetails?: (user: User) => void }>;
            return <TypedAppComponent onOpenUserDetails={openUserDetailsWindow} />;
          }
          return <AppComponent />;
        };
        
        // Use functional state update to get the most current windows state
        setWindows(prevWindows => {
          // Find next available instance ID
          let instanceId = 1;
          const existingIds = prevWindows.map(w => w.id).filter(id => id.startsWith(`${appId}-`));
          
          // Find the highest existing instance number
          for (const id of existingIds) {
            const match = id.match(new RegExp(`^${appId}-(\\d+)$`));
            if (match) {
              const num = parseInt(match[1], 10);
              if (num >= instanceId) {
                instanceId = num + 1;
              }
            }
          }
          
          const finalWindowId = `${appId}-${instanceId}`;
          
          // Double-check for conflicts
          while (prevWindows.some(w => w.id === finalWindowId)) {
            instanceId++;
          }
          
          const actualFinalId = `${appId}-${instanceId}`;
          
          // Load saved size
          const savedSize = loadWindowSize(actualFinalId);
          // Set larger default size for Support, Users, Profile, and Knowledge Base apps to accommodate all elements
          const defaultWidth = (appId === "support" || appId === "security-manager" || appId === "profile" || appId === "knowledge-base") ? Math.min(1400, window.innerWidth - 100) : Math.min(1000, window.innerWidth - 100);
          const defaultHeight = (appId === "support" || appId === "security-manager" || appId === "profile" || appId === "knowledge-base") ? Math.min(950, window.innerHeight - 100) : Math.min(700, window.innerHeight - 100);
          const windowWidth = savedSize?.width || defaultWidth;
          const windowHeight = savedSize?.height || defaultHeight;
          
          const newWindow: WindowState = {
            id: actualFinalId,
            appId: appId,
            title: app.label,
            icon: app.icon,
            component: WrappedComponent,
            isOpen: true,
            isMinimized: false,
            isMaximized: false,
            position: { 
              x: Math.max(20, 100 + (instanceId - 1) * 30), 
              y: Math.max(20, 50 + (instanceId - 1) * 30) 
            },
            size: { width: windowWidth, height: windowHeight },
            zIndex: Math.max(1000, ...prevWindows.map(w => w.zIndex)) + 50, // Ensure new windows are on top
          };

          const newWindows = [...prevWindows, newWindow];
          const allIds = newWindows.map(w => w.id);
          const duplicates = allIds.filter((id, index) => allIds.indexOf(id) !== index);
          
          if (duplicates.length > 0) {
            return prevWindows; // Don't add if duplicates detected
          }
          
          return newWindows;
        });
        
        setNextZIndex(prev => prev + 51);
        
      } catch (error) {
        console.error('Error creating window:', error);
      } finally {
        // Clean up
        pendingWindows.current.delete(appId);
        debounceTimeouts.current.delete(appId);
      }
    }, 10); // Very short debounce, just enough to prevent React Strict Mode double execution
    
    debounceTimeouts.current.set(appId, timeoutId);
  }, [desktopApps, loadWindowSize, nextZIndex, openUserDetailsWindow]);
  

  const closeWindow = useCallback((windowId: string) => {
    setWindows(prev => prev.filter(w => w.id !== windowId));
  }, []);

  const minimizeWindow = useCallback((windowId: string) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId ? { ...w, isMinimized: true } : w
    ));
  }, []);

  const showDesktop = useCallback(() => {
    setWindows(prev => prev.map(w => ({ ...w, isMinimized: true })));
  }, []);

  const openProfile = useCallback(() => {
    openWindow("profile");
  }, [openWindow]);

  const openLoginHistory = useCallback(() => {
    // Open profile page with login history tab active
    openWindow("profile");
    // Note: You could pass initialTab prop here in a real implementation
  }, [openWindow]);

  const maximizeWindow = useCallback((windowId: string) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId 
        ? { 
            ...w, 
            isMaximized: !w.isMaximized,
            originalPosition: w.isMaximized ? w.originalPosition : w.position,
            originalSize: w.isMaximized ? w.originalSize : w.size,
            position: w.isMaximized ? (w.originalPosition || w.position) : { x: 0, y: 0 },
            size: w.isMaximized ? (w.originalSize || w.size) : { width: window.innerWidth, height: window.innerHeight - 48 }
          } 
        : w
    ));
  }, []);

  const focusWindow = useCallback((windowId: string) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId ? { ...w, zIndex: nextZIndex + 10 } : w
    ));
    setNextZIndex(prev => prev + 11);
  }, [nextZIndex]);

  const updateWindowPosition = useCallback((windowId: string, position: { x: number; y: number }) => {
    setWindows(prev => {
      const windowIndex = prev.findIndex(w => w.id === windowId);
      if (windowIndex === -1) return prev;
      
      const window = prev[windowIndex];
      if (window.position.x === position.x && window.position.y === position.y) {
        return prev; // No change, don't update
      }
      
      const newWindows = [...prev];
      newWindows[windowIndex] = { ...window, position };
      return newWindows;
    });
  }, []);

  const updateWindowSize = useCallback((windowId: string, size: { width: number; height: number }) => {
    setWindows(prev => {
      const windowIndex = prev.findIndex(w => w.id === windowId);
      if (windowIndex === -1) return prev;
      
      const window = prev[windowIndex];
      if (window.size.width === size.width && window.size.height === size.height) {
        return prev; // No change, don't update
      }
      
      // Save the new size to localStorage
      saveWindowSize(windowId, size);
      
      const newWindows = [...prev];
      newWindows[windowIndex] = { ...window, size };
      return newWindows;
    });
  }, [saveWindowSize]);

  // Drag and drop handlers
  const handleIconDragStart = useCallback((iconId: string, event: React.MouseEvent) => {
    const iconRect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    
    setDragState({
      isDragging: true,
      draggedIcon: iconId,
      dragOffset: {
        x: event.clientX - iconRect.left,
        y: event.clientY - iconRect.top
      },
      mousePosition: { x: event.clientX, y: event.clientY }
    });

    // Prevent default drag behavior
    event.preventDefault();
  }, []);

  const handleIconDragMove = useCallback((event: MouseEvent) => {
    if (!dragState.isDragging) return;

    // Use requestAnimationFrame for smoother updates
    requestAnimationFrame(() => {
      setDragState(prev => ({
        ...prev,
        mousePosition: { x: event.clientX, y: event.clientY }
      }));
    });
  }, [dragState.isDragging]);

  const handleIconDragEnd = useCallback((event: MouseEvent) => {
    if (!dragState.isDragging || !dragState.draggedIcon) return;

    // Get drop position in grid coordinates
    const desktopRect = document.querySelector('.desktop-grid')?.getBoundingClientRect();
    if (!desktopRect) return;

    const cellWidth = 128; // Grid cell width
    const cellHeight = 128; // Grid cell height
    const padding = 24; // Desktop padding

    const relativeX = event.clientX - desktopRect.left - padding;
    const relativeY = event.clientY - desktopRect.top - padding;

    const targetGridX = Math.max(0, Math.min(gridSize.cols - 1, Math.floor(relativeX / cellWidth)));
    const targetGridY = Math.max(0, Math.min(gridSize.rows - 1, Math.floor(relativeY / cellHeight)));

    // Find the nearest available position
    const availablePosition = findNearestAvailablePosition(targetGridX, targetGridY, dragState.draggedIcon);

    // Update icon position
    const newPositions = iconPositions.map(pos =>
      pos.id === dragState.draggedIcon
        ? { ...pos, gridX: availablePosition.gridX, gridY: availablePosition.gridY }
        : pos
    );

    setIconPositions(newPositions);
    saveIconPositions(newPositions);

    // Reset drag state
    setDragState({
      isDragging: false,
      dragOffset: { x: 0, y: 0 },
      mousePosition: { x: 0, y: 0 }
    });
  }, [dragState, iconPositions, findNearestAvailablePosition, saveIconPositions, gridSize]);

  // Mouse event listeners
  useEffect(() => {
    if (dragState.isDragging) {
      document.addEventListener('mousemove', handleIconDragMove);
      document.addEventListener('mouseup', handleIconDragEnd);

      return () => {
        document.removeEventListener('mousemove', handleIconDragMove);
        document.removeEventListener('mouseup', handleIconDragEnd);
      };
    }
  }, [dragState.isDragging, handleIconDragMove, handleIconDragEnd]);

  return (
    // <NotificationProvider>
    <div className="h-screen overflow-hidden relative">
      {/* Desktop Background */}
      <div 
        className="absolute inset-0 bg-black"
        style={{
          background: `
            radial-gradient(circle at 25% 25%, rgba(88, 28, 135, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(59, 7, 100, 0.15) 0%, transparent 50%),
            linear-gradient(to bottom right, #0a0a0a, #1a0d2e, #000000)
          `
        }}
      />


      {/* Desktop Icons Grid */}
      <div className="absolute inset-0 p-6 pb-16 desktop-grid">
        <div 
          className="relative grid"
          style={{
            gridTemplateColumns: `repeat(${gridSize.cols}, 128px)`,
            gridTemplateRows: `repeat(${gridSize.rows}, 128px)`,
            gap: '8px'
          }}
        >
          {/* Positioned Desktop Icons */}
          {desktopApps.map((app) => {
            const iconPosition = getIconGridPosition(app.id);
            const isDraggedIcon = dragState.draggedIcon === app.id;
            const badge = app.id === "support" ? unreadMessages : undefined;
            
            return (
              <MemoizedDesktopIcon
                key={app.id}
                app={app}
                iconPosition={iconPosition}
                isDraggedIcon={isDraggedIcon}
                onDragStart={handleIconDragStart}
                openWindow={openWindow}
                badge={badge}
              />
            );
          })}
        </div>
      </div>

      {/* Drag Ghost */}
      <MemoizedDragGhost
        dragState={dragState}
        draggedApp={desktopApps.find(a => a.id === dragState.draggedIcon)}
        badge={dragState.draggedIcon === "support" ? unreadMessages : undefined}
      />

      {/* Window Manager */}
      <WindowManager
        windows={windows}
        onClose={closeWindow}
        onMinimize={minimizeWindow}
        onMaximize={maximizeWindow}
        onFocus={focusWindow}
        onUpdatePosition={updateWindowPosition}
        onUpdateSize={updateWindowSize}
        isMobile={false}
      />

      {/* Taskbar */}
      <Taskbar
        windows={windows}
        onWindowClick={(windowId) => {
          const window = windows.find(w => w.id === windowId);
          if (window?.isMinimized) {
            setWindows(prev => prev.map(w => 
              w.id === windowId ? { ...w, isMinimized: false, zIndex: nextZIndex + 10 } : w
            ));
            setNextZIndex(prev => prev + 11);
          } else {
            focusWindow(windowId);
          }
        }}
        onShowDesktop={showDesktop}
        onOpenSearch={() => setIsSearchOpen(true)}
        onShowLogin={() => setShowLoginModal(true)}
        onLock={() => setIsLockScreenOpen(true)}
        onOpenProfile={openProfile}
        onOpenLoginHistory={openLoginHistory}
      />

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />

      {/* Lock Screen Modal */}
      <LockScreenModal
        isOpen={isLockScreenOpen}
        onClose={() => {}} // Don't allow closing without unlock
        onUnlock={() => setIsLockScreenOpen(false)}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </div>
    // </NotificationProvider>
  );
}