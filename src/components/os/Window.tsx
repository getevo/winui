"use client";

import { useState, useRef, useEffect, memo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { X, Minus, Square, Maximize2 } from "lucide-react";
import { WindowState } from "./Desktop";

// Helper function to get app descriptions
const getAppDescription = (appId: string): string => {
  const descriptions: Record<string, string> = {
    "file-manager": "Browse and manage files",
    "video-center": "Stream and manage videos",
    "netdisk-tools": "Network storage utilities",
    "control-panel": "System configuration",
    "music": "Music player and library",
    "security-manager": "User management system",
    "users": "User management system",
    "storage-manager": "Storage monitoring",
    "dlna": "Media streaming server",
    "virtual-machine": "VM management",
    "app-center": "Application installer",
    "photos": "Photo gallery and editor",
    "docker": "Container management",
    "log-center": "System logs viewer",
    "downloads": "Download manager",
    "online-document": "Document editor",
    "support": "Help desk and tickets",
    "sync-backup": "Backup and sync",
    "task-manager": "System analytics",
    "analytics": "System analytics",
    "text-editor": "Text editing tool",
    "universal-search": "Global search",
    "version-manager": "Version control"
  };
  
  return descriptions[appId] || "Application";
};

interface WindowProps {
  window: WindowState;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onFocus: () => void;
  onUpdatePosition: (position: { x: number; y: number }) => void;
  onUpdateSize: (size: { width: number; height: number }) => void;
  isMobile?: boolean;
}

const WindowComponent = memo(function Window({
  window: windowData,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onUpdatePosition,
  onUpdateSize,
  isMobile = false,
}: WindowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [ghostPosition, setGhostPosition] = useState({ x: 0, y: 0 });
  const [ghostSize, setGhostSize] = useState({ width: 0, height: 0 });
  const windowRef = useRef<HTMLDivElement>(null);
  const lastUpdateTime = useRef<number>(0);

  const { component: Component } = windowData;

  const handleMouseMove = useCallback((e: MouseEvent) => {
    e.preventDefault();
    
    if (isDragging && !windowData.isMaximized && !isMobile) {
      const newX = Math.max(0, Math.min(window.innerWidth - 200, e.clientX - dragStart.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 100, e.clientY - dragStart.y));
      // Update ghost position instead of actual window position during drag
      setGhostPosition({ x: newX, y: newY });
    }

    if (isResizing && !windowData.isMaximized && !isMobile) {
      const newWidth = Math.max(400, resizeStart.width + (e.clientX - resizeStart.x));
      const newHeight = Math.max(300, resizeStart.height + (e.clientY - resizeStart.y));
      // Update ghost size instead of actual window size during resize
      setGhostSize({ width: newWidth, height: newHeight });
    }
  }, [isDragging, isResizing, windowData.isMaximized, isMobile, dragStart.x, dragStart.y, resizeStart.width, resizeStart.height, resizeStart.x, resizeStart.y]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length !== 1) return;
    e.preventDefault();
    
    const touch = e.touches[0];

    if (isDragging && !windowData.isMaximized && !isMobile) {
      const newX = Math.max(0, Math.min(window.innerWidth - 200, touch.clientX - dragStart.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 100, touch.clientY - dragStart.y));
      // Update ghost position instead of actual window position during drag
      setGhostPosition({ x: newX, y: newY });
    }

    if (isResizing && !windowData.isMaximized && !isMobile) {
      const newWidth = Math.max(400, resizeStart.width + (touch.clientX - resizeStart.x));
      const newHeight = Math.max(300, resizeStart.height + (touch.clientY - resizeStart.y));
      // Update ghost size instead of actual window size during resize
      setGhostSize({ width: newWidth, height: newHeight });
    }
  }, [isDragging, isResizing, windowData.isMaximized, isMobile, dragStart.x, dragStart.y, resizeStart.width, resizeStart.height, resizeStart.x, resizeStart.y]);

  const handleEnd = useCallback(() => {
    // Apply final position/size changes when drag/resize ends
    if (isDragging) {
      onUpdatePosition(ghostPosition);
    }
    if (isResizing) {
      onUpdateSize(ghostSize);
    }
    
    setIsDragging(false);
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, [isDragging, isResizing, ghostPosition, ghostSize, onUpdatePosition, onUpdateSize]);

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    // Add event listeners
    document.addEventListener("mousemove", handleMouseMove, { passive: false });
    document.addEventListener("mouseup", handleEnd, { passive: false });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleEnd, { passive: false });
    document.addEventListener("touchcancel", handleEnd, { passive: false });
    
    // Set cursor and prevent selection
    document.body.style.cursor = isDragging ? "grabbing" : isResizing ? "nw-resize" : "";
    document.body.style.userSelect = "none";
    document.body.style.webkitUserSelect = "none";

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleEnd);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleEnd);
      document.removeEventListener("touchcancel", handleEnd);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";
    };
  }, [isDragging, isResizing, handleMouseMove, handleTouchMove, handleEnd]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onFocus();
    
    if (windowData.isMaximized || isMobile) return;

    setIsDragging(true);
    setDragStart({
      x: e.clientX - windowData.position.x,
      y: e.clientY - windowData.position.y,
    });
    // Initialize ghost position to current position
    setGhostPosition({ x: windowData.position.x, y: windowData.position.y });
  }, [onFocus, windowData.isMaximized, windowData.position.x, windowData.position.y, isMobile]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (windowData.isMaximized) return;

    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: windowData.size.width,
      height: windowData.size.height,
    });
    // Initialize ghost size to current size
    setGhostSize({ width: windowData.size.width, height: windowData.size.height });
  }, [windowData.isMaximized, windowData.size.width, windowData.size.height]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onFocus();
    
    if (windowData.isMaximized || isMobile) return;

    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - windowData.position.x,
      y: touch.clientY - windowData.position.y,
    });
    // Initialize ghost position to current position
    setGhostPosition({ x: windowData.position.x, y: windowData.position.y });
  }, [onFocus, windowData.isMaximized, windowData.position.x, windowData.position.y, isMobile]);

  const handleDoubleClick = useCallback(() => {
    onMaximize();
  }, [onMaximize]);

  if (windowData.isMinimized) {
    return null;
  }

  return (
    <>
      {/* Ghost/Shadow overlay during drag/resize */}
      {(isDragging || isResizing) && !isMobile && (
        <div
          className="absolute bg-blue-200/40 border-2 border-blue-400 border-dashed rounded-lg pointer-events-none"
          style={{
            left: isDragging ? ghostPosition.x : windowData.position.x,
            top: isDragging ? ghostPosition.y : windowData.position.y,
            width: isResizing ? ghostSize.width : windowData.size.width,
            height: isResizing ? ghostSize.height : windowData.size.height,
            zIndex: windowData.zIndex + 1000,
          }}
        />
      )}
      
      {/* Actual window */}
      <div
        ref={windowRef}
        className={cn(
          "absolute bg-white/95 backdrop-blur-md shadow-2xl border-2 border-gray-300 flex flex-col overflow-hidden",
          "transition-all duration-200 ease-out",
          isMobile ? "rounded-none" : "rounded-lg",
          isDragging || isResizing ? "opacity-60" : "opacity-100"
        )}
        style={{
          left: isMobile ? 0 : windowData.position.x,
          top: isMobile ? 0 : windowData.position.y,
          width: isMobile ? "100vw" : windowData.size.width,
          height: isMobile ? "100vh" : windowData.size.height,
          zIndex: windowData.zIndex,
        }}
        onClick={onFocus}
      >
      {/* Window Title Bar */}
      <div
        className={cn(
          "flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 select-none touch-none",
          !isMobile && "cursor-default"
        )}
        onMouseDown={!isMobile ? handleMouseDown : undefined}
        onTouchStart={!isMobile ? handleTouchStart : undefined}
        onDoubleClick={!isMobile ? handleDoubleClick : undefined}
      >
        {/* Window Title and Icon */}
        <div className="flex items-center gap-2 flex-1">
          <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center">
            <windowData.icon className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium text-gray-800 truncate">
              {windowData.title}
            </span>
            {windowData.id !== 'login' && (
              <span className="text-xs text-gray-500 truncate leading-tight">
                {getAppDescription(windowData.id)}
              </span>
            )}
          </div>
        </div>

        {/* Window Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={onMinimize}
            className="w-6 h-6 rounded bg-yellow-400 hover:bg-yellow-500 flex items-center justify-center transition-colors"
          >
            <Minus className="w-3 h-3 text-yellow-800" />
          </button>
          {/* Hide maximize button on mobile */}
          {!isMobile && (
            <button
              onClick={onMaximize}
              className="w-6 h-6 rounded bg-green-400 hover:bg-green-500 flex items-center justify-center transition-colors"
            >
              {windowData.isMaximized ? (
                <Square className="w-3 h-3 text-green-800" />
              ) : (
                <Maximize2 className="w-3 h-3 text-green-800" />
              )}
            </button>
          )}
          <button
            onClick={onClose}
            className="w-6 h-6 rounded bg-red-400 hover:bg-red-500 flex items-center justify-center transition-colors"
          >
            <X className="w-3 h-3 text-red-800" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div 
        className="flex-1 overflow-auto bg-white" 
        style={{ pointerEvents: isDragging || isResizing ? 'none' : 'auto' }}
        data-window-content={windowData.id}
        onClick={(e) => {
          // Focus window when clicking anywhere in content area
          // Don't stop propagation to allow content interactions to work normally
          onFocus();
        }}
      >
        <Component />
      </div>

      {/* Resize Handle - Hidden on mobile */}
      {!windowData.isMaximized && !isMobile && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nw-resize"
          onMouseDown={handleResizeMouseDown}
        >
          <div className="absolute bottom-1 right-1 w-2 h-2 border-r-2 border-b-2 border-gray-400" />
        </div>
      )}
      </div>
    </>
  );
}, (prevProps, nextProps) => {
  // Only re-render if specific props changed - but ensure component identity is preserved
  if (prevProps.window.id !== nextProps.window.id) return false;
  if (prevProps.window.component !== nextProps.window.component) return false;
  
  // Check essential window properties for changes
  return (
    prevProps.window.isMinimized === nextProps.window.isMinimized &&
    prevProps.window.isMaximized === nextProps.window.isMaximized &&
    prevProps.window.position.x === nextProps.window.position.x &&
    prevProps.window.position.y === nextProps.window.position.y &&
    prevProps.window.size.width === nextProps.window.size.width &&
    prevProps.window.size.height === nextProps.window.size.height &&
    prevProps.window.zIndex === nextProps.window.zIndex &&
    prevProps.window.title === nextProps.window.title &&
    prevProps.isMobile === nextProps.isMobile
  );
});

export const Window = WindowComponent;