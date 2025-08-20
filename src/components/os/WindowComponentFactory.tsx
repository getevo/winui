"use client";

import React, { createContext, useContext } from "react";

// Context to provide window ID to child components
const WindowContext = createContext<string | null>(null);

// Map to store component instances for each window
const componentInstances = new Map<string, React.ComponentType>();

export function createWindowComponent(
  windowId: string,
  AppComponent: React.ComponentType<any>,
  props?: any
): React.ComponentType {
  // If we already have a component for this window, return it
  if (componentInstances.has(windowId)) {
    return componentInstances.get(windowId)!;
  }

  // Create a wrapper component that provides isolation through context
  const WindowComponent = React.memo(function WindowInstance() {
    // Create a unique key that changes for each window to force React remount
    const uniqueKey = `${AppComponent.name || 'Component'}-${windowId}`;
    
    return (
      <WindowContext.Provider value={windowId}>
        <div key={uniqueKey} data-window-id={windowId} style={{ height: '100%', width: '100%' }}>
          {props ? <AppComponent key={uniqueKey} {...props} /> : <AppComponent key={uniqueKey} />}
        </div>
      </WindowContext.Provider>
    );
  });

  // Give the component a unique display name
  WindowComponent.displayName = `WindowInstance_${windowId}`;

  // Store the component instance
  componentInstances.set(windowId, WindowComponent);
  
  return WindowComponent;
}

export function removeWindowComponent(windowId: string): void {
  componentInstances.delete(windowId);
}

export function hasWindowComponent(windowId: string): boolean {
  return componentInstances.has(windowId);
}

export function useWindowId(): string | null {
  return useContext(WindowContext);
}