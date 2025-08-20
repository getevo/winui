"use client";

import React, { useState } from "react";
import { User, Lock, Key, Camera, Clock, Activity } from "lucide-react";
import { LineChart } from "@/components/charts/LineChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Mock data for charts - formatted for task manager style
const loginHistoryData = [
  { x: "Jan 15", value: 3 },
  { x: "Jan 16", value: 5 },
  { x: "Jan 17", value: 2 },
  { x: "Jan 18", value: 4 },
  { x: "Jan 19", value: 6 },
  { x: "Jan 20", value: 3 },
  { x: "Jan 21", value: 4 },
];

const activeTimeData = [
  { x: "00:00", value: 0 },
  { x: "02:00", value: 0 },
  { x: "04:00", value: 0 },
  { x: "06:00", value: 15 },
  { x: "08:00", value: 120 },
  { x: "10:00", value: 180 },
  { x: "12:00", value: 60 },
  { x: "14:00", value: 200 },
  { x: "16:00", value: 150 },
  { x: "18:00", value: 90 },
  { x: "20:00", value: 45 },
  { x: "22:00", value: 30 },
];

const recentLogins = [
  { date: "2024-01-21 14:30:25", ip: "192.168.1.100", device: "Chrome on Windows" },
  { date: "2024-01-21 09:15:10", ip: "192.168.1.100", device: "Chrome on Windows" },
  { date: "2024-01-20 16:45:33", ip: "192.168.1.100", device: "Chrome on Windows" },
  { date: "2024-01-20 10:20:15", ip: "192.168.1.100", device: "Chrome on Windows" },
  { date: "2024-01-19 15:10:45", ip: "192.168.1.100", device: "Chrome on Windows" },
];

interface ProfileContentProps {
  initialTab?: string;
}

export default function ProfileContent({ initialTab = "personal" }: ProfileContentProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [formData, setFormData] = useState({
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4567",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    currentPin: "",
    newPin: "",
    confirmPin: "",
  });

  const tabs = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "activity", label: "Activity", icon: Activity },
    { id: "history", label: "Login History", icon: Clock },
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = (section: string) => {
    console.log(`Saving ${section}:`, formData);
    // Here you would implement actual save functionality
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shadow-lg">
            <span className="text-xl text-white font-medium">JD</span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Profile Settings</h1>
            <p className="text-gray-600">Manage your account settings and preferences</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 p-4">
          <nav className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                    activeTab === tab.id
                      ? "bg-blue-50 text-blue-600 border border-blue-200 font-bold"
                      : "text-gray-700 hover:bg-gray-50 font-medium"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === "personal" && (
            <div className="max-w-2xl space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleSave("personal")}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-bold"
                >
                  Save Changes
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Avatar</h2>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shadow-lg">
                    <span className="text-2xl text-white font-medium">JD</span>
                  </div>
                  <div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors font-bold">
                      <Camera className="w-4 h-4" />
                      Change Avatar
                    </button>
                    <p className="text-sm text-gray-500 mt-1">JPG, PNG up to 2MB</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="max-w-2xl space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                    <input
                      type="password"
                      value={formData.currentPassword}
                      onChange={(e) => handleInputChange("currentPassword", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                    <input
                      type="password"
                      value={formData.newPassword}
                      onChange={(e) => handleInputChange("newPassword", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleSave("password")}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-bold"
                >
                  Update Password
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Change PIN</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Current PIN</label>
                    <input
                      type="password"
                      value={formData.currentPin}
                      onChange={(e) => handleInputChange("currentPin", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      maxLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">New PIN</label>
                    <input
                      type="password"
                      value={formData.newPin}
                      onChange={(e) => handleInputChange("newPin", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      maxLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New PIN</label>
                    <input
                      type="password"
                      value={formData.confirmPin}
                      onChange={(e) => handleInputChange("confirmPin", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      maxLength={6}
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleSave("pin")}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-bold"
                >
                  Update PIN
                </button>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="space-y-6">
              {/* Monthly Activity Summary */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Activity Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">127</div>
                    <div className="text-sm text-gray-600">Total Login Sessions</div>
                    <div className="text-xs text-gray-500 mt-1">+12% from last month</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">42.5h</div>
                    <div className="text-sm text-gray-600">Total Active Time</div>
                    <div className="text-xs text-gray-500 mt-1">Average 1.4h per day</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">23</div>
                    <div className="text-sm text-gray-600">Active Days</div>
                    <div className="text-xs text-gray-500 mt-1">74% of month</div>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>Activity Insights:</strong> Your most active period is between 2-6 PM, with peak usage on weekdays. 
                    You've maintained consistent daily engagement with an average session duration of 20 minutes. 
                    Weekend activity is 35% lower than weekdays, showing good work-life balance.
                  </p>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Daily Active Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div style={{ height: '160px' }}>
                    <LineChart
                      data={activeTimeData}
                      series={[{ dataKey: "value", name: "Active Time (minutes)", color: "#2F7BFF" }]}
                      height={160}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    ⚪ Peak Activity: 200 minutes at 14:00 / Average: 85 minutes per day
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Login Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div style={{ height: '160px' }}>
                    <LineChart
                      data={loginHistoryData}
                      series={[{ dataKey: "value", name: "Login Count", color: "#7B61FF" }]}
                      height={160}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    ⚪ Peak Logins: 6 on Jan 19 / Average: 3.9 logins per day
                  </p>
                </CardContent>
              </Card>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Login History</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Date & Time</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">IP Address</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-700">Device</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentLogins.map((login, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-3 px-4 text-gray-900">{login.date}</td>
                          <td className="py-3 px-4 text-gray-600">{login.ip}</td>
                          <td className="py-3 px-4 text-gray-600">{login.device}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}