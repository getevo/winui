"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X, Minus, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppWindowProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  tabs?: {
    id: string;
    label: string;
    content: React.ReactNode;
  }[];
  defaultTab?: string;
  onClose?: () => void;
  onMinimize?: () => void;
  onMaximize?: () => void;
  resizable?: boolean;
  movable?: boolean;
  focused?: boolean;
}

export function AppWindow({
  title,
  children,
  className,
  tabs,
  defaultTab,
  onClose,
  onMinimize,
  onMaximize,
  resizable = true,
  movable = true,
  focused = false,
  ...props
}: AppWindowProps) {
  const windowClass = cn(
    "window-chrome",
    focused && "focused",
    className
  );

  const WindowHeader = () => (
    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
      <h3 className="font-semibold text-text-primary text-sm">{title}</h3>
      
      {/* Window Controls */}
      <div className="flex items-center gap-1">
        {onMinimize && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-bg-subtle"
            onClick={onMinimize}
          >
            <Minus className="h-3 w-3" />
          </Button>
        )}
        {onMaximize && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-bg-subtle"
            onClick={onMaximize}
          >
            <Square className="h-3 w-3" />
          </Button>
        )}
        {onClose && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-accent-danger hover:text-white"
            onClick={onClose}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );

  if (tabs && tabs.length > 0) {
    return (
      <Card className={windowClass} {...props}>
        <WindowHeader />
        <CardContent className="p-0">
          <Tabs defaultValue={defaultTab || tabs[0].id}>
            <div className="px-4 pt-4">
              <TabsList className="grid w-full grid-cols-3">
                {tabs.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {tabs.map((tab) => (
              <TabsContent key={tab.id} value={tab.id} className="p-4 pt-6">
                {tab.content}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={windowClass} {...props}>
      <WindowHeader />
      <CardContent className="p-4">
        {children}
      </CardContent>
    </Card>
  );
}