"use client";

import { Window } from "./Window";
import { WindowState } from "./Desktop";

interface WindowManagerProps {
  windows: WindowState[];
  onClose: (windowId: string) => void;
  onMinimize: (windowId: string) => void;
  onMaximize: (windowId: string) => void;
  onFocus: (windowId: string) => void;
  onUpdatePosition: (windowId: string, position: { x: number; y: number }) => void;
  onUpdateSize: (windowId: string, size: { width: number; height: number }) => void;
  isMobile?: boolean;
}

export function WindowManager({
  windows,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onUpdatePosition,
  onUpdateSize,
  isMobile = false,
}: WindowManagerProps) {
  return (
    <>
      {windows.map((window) => (
        <Window
          key={window.id}
          window={window}
          onClose={() => onClose(window.id)}
          onMinimize={() => onMinimize(window.id)}
          onMaximize={() => onMaximize(window.id)}
          onFocus={() => onFocus(window.id)}
          onUpdatePosition={(position) => onUpdatePosition(window.id, position)}
          onUpdateSize={(size) => onUpdateSize(window.id, size)}
          isMobile={isMobile}
        />
      ))}
    </>
  );
}