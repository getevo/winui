"use client";

import React, { useState, useEffect } from "react";
import { Settings, Clock, Lock, UserMinus, LogOut, X } from "lucide-react";

interface UserProfileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  position: { x: number; y: number };
  onLogout: () => void;
  onLock: () => void;
  onOpenProfile: () => void;
  onOpenLoginHistory: () => void;
}

export function UserProfileMenu({ isOpen, onClose, position, onLogout, onLock, onOpenProfile, onOpenLoginHistory }: UserProfileMenuProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setTimeout(() => setIsVisible(true), 50);
    } else {
      setIsVisible(false);
      setTimeout(() => setShouldRender(false), 300);
    }
  }, [isOpen]);

  const handleAction = (action: string) => {
    switch (action) {
      case 'preferences':
        onOpenProfile();
        break;
      case 'login-history':
        onOpenLoginHistory();
        break;
      case 'lock':
        onLock();
        break;
      case 'set-away':
        console.log('Set as away - functionality to be implemented');
        break;
      case 'logout':
        onLogout();
        break;
      default:
        console.log(`Unknown action: ${action}`);
    }
    onClose();
  };

  const menuItems = [
    { id: 'preferences', label: 'Preferences', icon: Settings },
    { id: 'login-history', label: 'Login History', icon: Clock },
    { id: 'lock', label: 'Lock', icon: Lock },
    { id: 'set-away', label: 'Set as Away', icon: UserMinus },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  if (!shouldRender) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-[999997]"
        onClick={onClose}
      />
      
      {/* User Profile Menu - styled like notification center */}
      <div className={`fixed bottom-16 right-4 w-[320px] max-h-[500px] bg-white/95 backdrop-blur-md border border-white/30 rounded-xl shadow-2xl z-[999999] overflow-hidden transition-all duration-300 ease-out transform ${
        isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'
      }`}>
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shadow-lg">
              <span className="text-lg text-white font-medium">JD</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">John Doe</h3>
              <p className="text-sm text-gray-500">john.doe@example.com</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="p-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleAction(item.id)}
                className="group w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 active:bg-gray-200 rounded-lg transition-all duration-150 text-left transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <div className="w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center transition-colors duration-150">
                  <Icon className="w-4 h-4 text-gray-600 group-hover:text-gray-700 transition-colors duration-150" />
                </div>
                <span className="text-sm font-medium group-hover:text-gray-900 transition-colors duration-150">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}