# Dashboard Demo Context

## Project Overview
This is a Windows UI-style dashboard demo built with Next.js 15, React 19, and Tailwind CSS. The main application is located in the `dashboard-demo/` directory and features a desktop-style OS interface with draggable windows, a taskbar, and desktop icons.

## Recent Work Summary

### Major Issues Resolved
1. **React Key Collision Errors**: Fixed duplicate window IDs being created due to React Strict Mode double execution
2. **Window State Sharing**: Multiple instances of the same app were linked - resizing/minimizing one affected others
3. **UI Performance Issues**: Dropdown menus and overall UI interactions were sluggish
4. **Chart Rendering Problems**: Task Manager app charts were not displaying properly

### Key Features Implemented

#### 1. Multiple Window Instances System
- **Problem**: Users could only open one instance of each app, and multiple instances shared state
- **Solution**: Implemented proper window ID generation with instance tracking
- **Technical Details**:
  - Each window gets unique ID format: `${appId}-${instanceId}`
  - Added `appId` field to `WindowState` interface to track app association
  - Implemented debounced window creation with `useCallback` and `setTimeout` (10ms)
  - Used functional state updates to prevent race conditions
  - Added pending window tracking with `useRef` to prevent React Strict Mode issues

#### 2. Enhanced Color System (128-Color Palette)
- **Created**: `/src/lib/colorPalette.ts` with 128 distinct colors
- **Features**:
  - Text-based hash function for consistent color generation
  - Smart contrast detection and adjustment
  - Opacity variants and darker color generation
  - Both desktop icons and taskbar items use the same color system
- **Implementation**: Each app gets a unique color based on its name/ID that appears consistently across the interface

#### 3. Windows 11-Style Taskbar
- **Visual Design**:
  - Larger app buttons (min-width: 160px, max-width: 220px)
  - Reduced border radius (`rounded-sm` instead of `rounded-lg`)
  - Enhanced icon containers (24px × 24px) with proper contrast
  - Height reduced to 48px (h-12) for better proportions
- **Functionality**:
  - Show Desktop button on far right (minimizes all windows)
  - Dynamic color system with smart contrast for icons
  - Removed active indicator dots per user request
  - Better hover states and transitions

#### 4. UI Performance Optimizations
- **Dropdown Menus**: 
  - Memoized `SortableHeader` component with `React.memo()`
  - Used `useCallback` for event handlers
  - GPU acceleration with `transform-gpu` classes
  - Reduced animation duration (150ms vs 200ms)
- **Table Performance**:
  - Hardware acceleration for row hover effects (100ms transitions)
  - CSS containment with `contain: layout style`
  - Optimized scrolling with `-webkit-overflow-scrolling: touch`
- **Custom CSS**: Created `performance.css` with GPU acceleration and reduced motion support

#### 5. Window Management Improvements
- **Size Persistence**: Window sizes saved to localStorage and restored on next opening
- **Chart Fix**: ResponsiveContainer height changed from "100%" to explicit `{height}` prop
- **Window Layout**: Updated calculations for new taskbar height (48px)
- **Clean Titles**: Removed instance numbers from window titles per user request

### Current Architecture

#### Key Components
- **Desktop.tsx** (`/src/components/os/`): Core window management with instance ID generation
- **Taskbar.tsx** (`/src/components/os/`): Windows 11-style taskbar with color system
- **WindowManager.tsx** (`/src/components/os/`): Simple window mapping component  
- **Window.tsx** (`/src/components/os/`): Individual window component with drag/resize
- **DesktopIcon.tsx** (`/src/components/os/`): Desktop icons with color system

#### Apps Structure
- **UsersContent.tsx** (`/src/app/users/`): Optimized with performance improvements
- **AnalyticsContent.tsx** (`/src/app/analytics/`): Charts with fixed height containers
- Other apps in `/src/app/` directories loaded via lazy imports

#### Color System
- **colorPalette.ts** (`/src/lib/`): 128-color palette with hash-based generation
- Functions: `getColorFromText()`, `getColorWithOpacity()`, `getDarkerColor()`, etc.
- Smart contrast detection for optimal icon visibility

### Technical Details

#### Window ID System
```typescript
// Format: ${appId}-${instanceId}
const windowId = `security-manager-1`; // First instance
const windowId = `security-manager-2`; // Second instance

interface WindowState {
  id: string;           // Unique window ID
  appId: string;        // App identifier for color/state tracking
  title: string;        // Display title (no numbers)
  // ... other properties
}
```

#### Debounced Window Creation
```typescript
const openWindow = useCallback(async (appId: string) => {
  const pendingKey = `${appId}-pending`;
  if (pendingWindows.current.has(pendingKey)) return;
  
  pendingWindows.current.add(pendingKey);
  const timeoutId = setTimeout(async () => {
    // Window creation logic
  }, 10); // 10ms debounce for React Strict Mode
}, [dependencies]);
```

#### Color System Usage
```typescript
const iconColor = getColorFromText(window.appId || window.title);
const iconBgColor = isDark 
  ? getColorWithOpacity(iconColor, 0.25)
  : getColorWithOpacity(getDarkerColor(iconColor, 0.4), 0.3);
```

### File Structure
```
dashboard-demo/
├── src/
│   ├── components/os/          # Desktop OS interface
│   ├── app/                    # App windows (users, analytics, etc.)
│   ├── lib/colorPalette.ts     # 128-color system
│   ├── styles/performance.css   # UI performance optimizations
│   └── components/ui/          # shadcn/ui components
├── CLAUDE.md                   # Project guidance
└── context.md                  # This file
```

### Development Status
- ✅ Multiple window instances working independently
- ✅ React key collision errors resolved
- ✅ Color system with 128 unique colors implemented
- ✅ Windows 11-style taskbar completed
- ✅ UI performance optimized (dropdowns, animations)
- ✅ Chart rendering issues fixed
- ✅ Show desktop functionality added
- ✅ Window size persistence implemented

### Server Information
- **Development Server**: Running on port 3002 (http://localhost:3002)
- **Build Tool**: Next.js 15 with Turbopack
- **Status**: All optimizations active and functional

### Key Lessons Learned
1. **React Strict Mode**: Double execution can cause duplicate state issues - use debouncing
2. **Performance**: Hardware acceleration (`transform: translateZ(0)`) significantly improves UI smoothness  
3. **State Management**: Functional state updates prevent race conditions in async operations
4. **Color Systems**: Hash-based color generation provides consistent, unique visual identity
5. **User Experience**: Small details like removing numbered titles and indicator dots matter

This context represents the current state of the project with all major features implemented and optimized.