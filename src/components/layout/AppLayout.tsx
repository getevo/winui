"use client";

import { usePathname } from "next/navigation";
import { Desktop } from "../os/Desktop";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();
  
  // Show login page with special styling
  if (pathname === "/login") {
    return (
      <div className="min-h-screen bg-app">
        {children}
      </div>
    );
  }

  // For all other pages, show the OS-style desktop
  return <Desktop />;
}