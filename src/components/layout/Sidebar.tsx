"use client";

import { cn } from "@/lib/utils";
import {
  Home,
  Users,
  Files,
  BarChart3,
  MessageCircle,
  Settings,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

const navItems: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: Home,
    href: "/",
  },
  {
    id: "users",
    label: "Users",
    icon: Users,
    href: "/users",
  },
  {
    id: "files",
    label: "File Manager",
    icon: Files,
    href: "/files",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    href: "/analytics",
  },
  {
    id: "support",
    label: "Support",
    icon: MessageCircle,
    href: "/support",
  },
];

const bottomNavItems: NavItem[] = [
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    href: "/settings",
  },
  {
    id: "logout",
    label: "Logout",
    icon: LogOut,
    href: "/login",
  },
];

export function Sidebar() {
  const pathname = usePathname();

  const NavItemComponent = ({ item }: { item: NavItem }) => {
    const isActive = pathname === item.href;
    const Icon = item.icon;

    return (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
          "h-9 relative",
          isActive
            ? "bg-accent-primary/10 text-accent-primary"
            : "text-text-secondary hover:text-text-primary hover:bg-bg-subtle"
        )}
      >
        {isActive && (
          <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-accent-primary rounded-r-full" />
        )}
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="flex flex-col w-56 h-full bg-bg-surface border-r border-border">
      {/* Logo/Brand */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-border">
        <div className="h-8 w-8 bg-accent-primary rounded-md flex items-center justify-center">
          <Home className="h-4 w-4 text-white" />
        </div>
        <div>
          <div className="font-semibold text-text-primary text-sm">Dashboard</div>
          <div className="text-xs text-text-secondary">Demo App</div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavItemComponent key={item.id} item={item} />
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="border-t border-border p-4 space-y-1">
        {bottomNavItems.map((item) => (
          <NavItemComponent key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}