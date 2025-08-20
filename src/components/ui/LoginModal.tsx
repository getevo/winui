"use client";

import { useState } from "react";
import { User, Lock, Github, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isClosing, setIsClosing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Simulate login process
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check credentials
    if (username === "admin" && password === "admin") {
      // Success - start closing animation
      setIsLoading(false);
      setIsClosing(true);
      
      // Wait for animation to complete, then close
      setTimeout(() => {
        onClose();
        setUsername("");
        setPassword("");
        setError("");
        setIsClosing(false);
      }, 300); // Match animation duration
    } else {
      // Error - show error message
      setIsLoading(false);
      setError("Invalid username or password. Please try again.");
    }
  };

  const handleClose = () => {
    if (!isLoading && !isClosing) {
      onClose();
      setUsername("");
      setPassword("");
      setError("");
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998] transition-opacity duration-300",
          isClosing ? "opacity-0" : "opacity-100"
        )}
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4 z-[9999]">
        <div
          className={cn(
            "bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-lg transition-all duration-300",
            isClosing ? "opacity-0 scale-95" : "opacity-100 scale-100"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-center p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Sign In</h2>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Social Login */}
            <div className="space-y-3">
              <button
                onClick={() => {/* Handle Google login */}}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <Mail className="w-5 h-5" />
                Continue with Google
              </button>
              <button
                onClick={() => {/* Handle GitHub login */}}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                <Github className="w-5 h-5" />
                Continue with GitHub
              </button>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            {/* Traditional Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="Enter your username"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {/* Handle forgot password */}}
                    className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
                    disabled={isLoading}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={cn(
                  "w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium transition-colors",
                  "hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

          </div>
        </div>
      </div>
    </>
  );
}