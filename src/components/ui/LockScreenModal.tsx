"use client";

import React, { useState, useEffect } from "react";
import { Lock } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

interface LockScreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: () => void;
}

export function LockScreenModal({ isOpen, onClose, onUnlock }: LockScreenModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Correct PIN for demo (in real app this would be hashed/encrypted)
  const CORRECT_PIN = "123456";

  useEffect(() => {
    if (isOpen) {
      setPin("");
      setError("");
    }
  }, [isOpen]);

  const handlePinChange = (value: string) => {
    // Only allow numbers and limit to 6 digits
    const numericValue = value.replace(/\D/g, '').slice(0, 6);
    setPin(numericValue);
    setError("");
    
    // Auto-submit when 6 digits are entered
    if (numericValue.length === 6) {
      handlePinSubmit(numericValue);
    }
  };

  const handlePinSubmit = async (pinToCheck: string) => {
    if (isLoading) return; // Prevent multiple submissions
    
    setIsLoading(true);
    
    // Simulate authentication delay
    setTimeout(() => {
      if (pinToCheck === CORRECT_PIN) {
        onUnlock();
        setPin("");
        setError("");
      } else {
        setError("Incorrect PIN. Please try again.");
        setPin("");
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    handlePinSubmit(pin);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      // Don't allow closing lock screen with Escape
      e.preventDefault();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[999998] transition-opacity duration-300"
        onClick={() => {}} // Prevent closing lock screen
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4 z-[999999]">
        <div
          className="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-lg transition-all duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-center p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Screen Lock</h2>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* User Profile Header */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shadow-lg">
                <span className="text-2xl text-white font-medium">JD</span>
              </div>
              <h1 className="text-xl font-semibold text-gray-800 mb-2">John Doe</h1>
              <p className="text-gray-600">Enter your 6-digit PIN to unlock</p>
            </div>

            {/* PIN Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  value={pin}
                  onChange={(value) => handlePinChange(value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  containerClassName="gap-3"
                >
                  <InputOTPGroup className="gap-3">
                    <InputOTPSlot 
                      index={0} 
                      className="w-12 h-12 text-lg font-semibold border-2 border-gray-300 bg-gray-50 shadow-sm hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                    />
                    <InputOTPSlot 
                      index={1} 
                      className="w-12 h-12 text-lg font-semibold border-2 border-gray-300 bg-gray-50 shadow-sm hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                    />
                    <InputOTPSlot 
                      index={2} 
                      className="w-12 h-12 text-lg font-semibold border-2 border-gray-300 bg-gray-50 shadow-sm hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                    />
                    <InputOTPSlot 
                      index={3} 
                      className="w-12 h-12 text-lg font-semibold border-2 border-gray-300 bg-gray-50 shadow-sm hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                    />
                    <InputOTPSlot 
                      index={4} 
                      className="w-12 h-12 text-lg font-semibold border-2 border-gray-300 bg-gray-50 shadow-sm hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                    />
                    <InputOTPSlot 
                      index={5} 
                      className="w-12 h-12 text-lg font-semibold border-2 border-gray-300 bg-gray-50 shadow-sm hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                    />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {pin.length < 6 && (
                <button
                  type="submit"
                  disabled={pin.length < 6 || isLoading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Unlock
                </button>
              )}
              
              {(isLoading || pin.length === 6) && (
                <div className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Verifying...
                </div>
              )}
            </form>

            {/* Help Text */}
            <div className="text-center">
              <p className="text-gray-500 text-sm">
                Demo PIN: 123456
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}