"use client";

import React, { useState, useEffect, useRef } from "react";
import { SearchItem, searchItems } from "@/lib/searchData";
import { Search, Command } from "lucide-react";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery("");
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const searchResults = searchItems(query);
    setResults(searchResults);
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (results[selectedIndex]) {
            handleItemClick(results[selectedIndex]);
          }
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, results, selectedIndex, onClose]);

  const handleItemClick = (item: SearchItem) => {
    console.log("Opening:", item);
    // Here you would handle opening the item (navigate, open app, etc.)
    onClose();
  };

  const getTypeColor = (type: SearchItem['type']) => {
    switch (type) {
      case 'chat': return 'bg-green-500';
      case 'user': return 'bg-blue-500';
      case 'file': return 'bg-orange-500';
      case 'setting': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeLabel = (type: SearchItem['type']) => {
    switch (type) {
      case 'chat': return 'Chat';
      case 'user': return 'User';
      case 'file': return 'File';
      case 'setting': return 'Setting';
      default: return 'Item';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999999] flex items-start justify-center pt-[10vh] px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Search Modal */}
      <div className="relative w-full max-w-2xl bg-white/10 backdrop-blur-xl rounded-lg border border-white/20 shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 p-4 border-b border-white/10">
          <Search className="w-5 h-5 text-white/70" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for chats, users, files, or settings..."
            className="flex-1 bg-transparent text-white placeholder-white/50 outline-none text-lg"
          />
        </div>

        {/* Search Results */}
        <div className="max-h-96 overflow-y-auto">
          {query && results.length === 0 && (
            <div className="p-8 text-center text-white/50">
              <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No results found for "{query}"</p>
            </div>
          )}

          {query && results.length > 0 && (
            <div className="p-2">
              {results.map((item, index) => {
                const Icon = item.icon;
                const isSelected = index === selectedIndex;
                
                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-150 ${
                      isSelected 
                        ? 'bg-white/20 transform scale-[1.02]' 
                        : 'hover:bg-white/10'
                    }`}
                  >
                    <div className="relative">
                      <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                        <Icon className="w-5 h-5 text-white/90" />
                      </div>
                      <div className={`absolute -top-1 -right-1 w-4 h-4 ${getTypeColor(item.type)} rounded-full flex items-center justify-center`}>
                        <span className="text-[8px] text-white font-bold">
                          {getTypeLabel(item.type)[0]}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-medium truncate">
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div className="text-white/60 text-sm truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>

                    {item.lastActivity && (
                      <div className="text-white/40 text-xs">
                        {item.lastActivity}
                      </div>
                    )}

                    <div className="flex items-center gap-1 px-2 py-1 bg-white/5 rounded text-xs text-white/50">
                      {getTypeLabel(item.type)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!query && (
            <div className="p-8 text-center text-white/50">
              <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg mb-2">Search Everything</p>
              <p className="text-sm">Try searching for "Hello", "Evo", or "user"</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {results.length > 0 && (
          <div className="flex items-center justify-between p-3 border-t border-white/10 bg-white/5 text-xs text-white/50">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <span className="px-1 py-0.5 bg-white/10 rounded">↑↓</span>
                <span>Navigate</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="px-1 py-0.5 bg-white/10 rounded">↵</span>
                <span>Open</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="px-1 py-0.5 bg-white/10 rounded">Esc</span>
              <span>Close</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}