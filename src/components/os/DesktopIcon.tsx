"use client";

import { useState, useEffect, memo, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { getColorFromText } from "@/lib/colorPalette";

interface DesktopIconProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  position?: { x: number; y: number };
  onPositionChange?: (position: { x: number; y: number }) => void;
  onDragStart?: (event: React.MouseEvent) => void;
  isGhost?: boolean;
  badge?: number;
}

const DesktopIconComponent = memo(function DesktopIcon({ 
  icon: Icon, 
  label, 
  onClick, 
  disabled = false, 
  position, 
  onPositionChange,
  onDragStart,
  isGhost = false,
  badge
}: DesktopIconProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipTimer, setTooltipTimer] = useState<NodeJS.Timeout | null>(null);

  const handleClick = useCallback(() => {
    if (!disabled && !isDragging) {
      onClick();
    }
  }, [disabled, isDragging, onClick]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled || isGhost) return;
    setIsPressed(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    
    // Start drag if onDragStart is provided
    if (onDragStart) {
      onDragStart(e);
    }
  }, [disabled, isGhost, onDragStart]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPressed && !isDragging) {
      const distance = Math.sqrt(
        Math.pow(e.clientX - dragStart.x, 2) + Math.pow(e.clientY - dragStart.y, 2)
      );
      if (distance > 5) {
        setIsDragging(true);
      }
    }
  }, [isPressed, isDragging, dragStart.x, dragStart.y]);

  const handleMouseUp = useCallback(() => {
    setIsPressed(false);
    if (isDragging) {
      setTimeout(() => setIsDragging(false), 100);
    }
  }, [isDragging]);

  const handleMouseEnter = useCallback(() => {
    // Clear any existing timer
    if (tooltipTimer) {
      clearTimeout(tooltipTimer);
    }
    
    // Set a new timer to show tooltip after 1.5 seconds
    const timer = setTimeout(() => {
      setShowTooltip(true);
    }, 1500);
    
    setTooltipTimer(timer);
  }, [tooltipTimer]);

  const handleMouseLeave = useCallback(() => {
    // Clear the timer
    if (tooltipTimer) {
      clearTimeout(tooltipTimer);
      setTooltipTimer(null);
    }
    
    // Hide tooltip
    setShowTooltip(false);
    setIsPressed(false);
  }, [tooltipTimer]);

  // Generate background color based on app name using our 128-color palette
  const backgroundColor = useMemo(() => {
    return getColorFromText(label);
  }, [label]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (tooltipTimer) {
        clearTimeout(tooltipTimer);
      }
    };
  }, [tooltipTimer]);

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center w-32 h-32 p-2 rounded cursor-default transition-all duration-150",
        "hover:bg-white/5 active:bg-white/10 touch-manipulation select-none",
        isPressed && "scale-95",
        disabled && "opacity-50 cursor-not-allowed hover:bg-transparent active:bg-transparent",
        isDragging && "z-50",
        isGhost && "opacity-90"
      )}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onTouchStart={() => !disabled && setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      draggable={false}
    >
      {/* Icon Background with solid color */}
      <div 
        className={cn(
          "relative w-12 h-12 rounded-sm flex items-center justify-center mb-2 shadow-lg border border-white/20",
          !disabled && "hover:shadow-xl"
        )}
        style={{
          backgroundColor: backgroundColor,
        }}
      >
        {/* Tooltip positioned on top of icon itself */}
        {showTooltip && !isDragging && !isGhost && (
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50 animate-in fade-in duration-200">
            {label}
          </div>
        )}
        <Icon className="w-6 h-6 text-white drop-shadow-sm" />
        
        {/* Badge for unread messages */}
        {badge !== undefined && badge > 0 && (
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-medium border-2 border-white shadow-lg">
            {badge > 99 ? '99+' : badge}
          </div>
        )}
      </div>
      
      {/* Label - non-selectable */}
      <span 
        className="text-xs text-white/90 text-center leading-tight font-medium max-w-full truncate select-none pointer-events-none pb-2"
        style={{ 
          userSelect: 'none', 
          WebkitUserSelect: 'none',
          textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)'
        }}
      >
        {label}
      </span>
    </div>
  );
}, (prevProps, nextProps) => {
  // Only re-render if essential props change
  return (
    prevProps.label === nextProps.label &&
    prevProps.disabled === nextProps.disabled &&
    prevProps.isGhost === nextProps.isGhost &&
    prevProps.icon === nextProps.icon &&
    prevProps.badge === nextProps.badge
  );
});

export const DesktopIcon = DesktopIconComponent;