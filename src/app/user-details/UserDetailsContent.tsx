"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { User, Camera, Key, Save, Shield, Ban, CheckCircle, RefreshCw, Copy, Eye, EyeOff } from "lucide-react";
import { format } from "date-fns";
import { User as UserType } from "@/lib/database";
import { badgeVariants } from "@/lib/colors";

interface UserDetailsContentProps {
  userId: string;
}

export default function UserDetailsContent({ userId }: UserDetailsContentProps) {
  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("general");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    address: "",
    userGroup: "user" as UserType['userGroup'],
    status: "active" as UserType['status']
  });

  useEffect(() => {
    loadUser();
  }, [userId]);

  const loadUser = async () => {
    setLoading(true);
    try {
      // Mock API call - replace with actual API
      const mockUser: UserType = {
        id: userId,
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        phone: "+1 (555) 123-4567",
        company: "Acme Corp",
        address: "123 Main St, New York, NY 10001",
        userGroup: "user",
        status: "active",
        registrationDate: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        avatar: undefined
      };
      
      setUser(mockUser);
      setFormData({
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        email: mockUser.email,
        phone: mockUser.phone || "",
        company: mockUser.company || "",
        address: mockUser.address || "",
        userGroup: mockUser.userGroup,
        status: mockUser.status
      });
      setAvatarPreview(mockUser.avatar || null);
    } catch (error) {
      console.error("Failed to load user:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Mock API call - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update local user state
      if (user) {
        const updatedUser = { ...user, ...formData };
        setUser(updatedUser);
      }
    } catch (error) {
      console.error("Failed to save user:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(password);
  };

  const copyPassword = () => {
    navigator.clipboard.writeText(password);
  };

  const handleBlockToggle = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const newStatus = user.status === "blocked" ? "active" : "blocked";
      setUser({ ...user, status: newStatus });
      setFormData({ ...formData, status: newStatus });
    } catch (error) {
      console.error("Failed to toggle block status:", error);
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    const variant = badgeVariants.status[status as keyof typeof badgeVariants.status] || badgeVariants.status.inactive;
    return {
      backgroundColor: variant.bg,
      color: variant.text,
      borderColor: variant.border,
    };
  };

  const getUserGroupBadgeStyle = (group: string) => {
    const variant = badgeVariants.role[group as keyof typeof badgeVariants.role] || badgeVariants.role.user;
    return {
      backgroundColor: variant.bg,
      color: variant.text,
      borderColor: variant.border,
    };
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="text-gray-500">Loading user details...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-gray-500">User not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-50 overflow-auto relative">
      {/* Header */}
      <div className="bg-gray-50 pt-6 pb-2">
        <div className="px-6 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md border p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Avatar className="h-20 w-20 border-4 border-white shadow-lg">
                    <AvatarImage src={avatarPreview || user.avatar} />
                    <AvatarFallback className="text-lg font-semibold bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                      {user.firstName[0]}{user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-2 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg transition-colors"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900">
                    {user.firstName} {user.lastName}
                  </h1>
                  <p className="text-gray-600">{user.email}</p>
                  <div className="flex items-center space-x-3 mt-2">
                    <Badge className="text-xs border" style={getStatusBadgeStyle(user.status)}>
                      {user.status}
                    </Badge>
                    <Badge className="text-xs border" style={getUserGroupBadgeStyle(user.userGroup)}>
                      {user.userGroup}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant={user.status === "blocked" ? "default" : "destructive"}
                  size="sm"
                  onClick={handleBlockToggle}
                  disabled={saving}
                >
                  {user.status === "blocked" ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Unblock
                    </>
                  ) : (
                    <>
                      <Ban className="h-4 w-4 mr-2" />
                      Block
                    </>
                  )}
                </Button>
                <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                  {saving ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="p-6 max-w-4xl mx-auto pt-2">

        {/* Tabs Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="h-auto bg-transparent rounded-none p-0 gap-0">
            <TabsTrigger 
              value="general" 
              className="relative rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 data-[state=active]:text-gray-900 transition-colors overflow-visible"
            >
              <User className="h-4 w-4 mr-2" />
              <span className="relative">
                General
                {activeTab === "general" && (
                  <span className="absolute bottom-[-0.75rem] left-0 right-0 h-0.5 bg-blue-600"></span>
                )}
              </span>
            </TabsTrigger>
            <TabsTrigger 
              value="security" 
              className="relative rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 data-[state=active]:text-gray-900 transition-colors overflow-visible"
            >
              <Shield className="h-4 w-4 mr-2" />
              <span className="relative">
                Security
                {activeTab === "security" && (
                  <span className="absolute bottom-[-0.75rem] left-0 right-0 h-0.5 bg-blue-600"></span>
                )}
              </span>
            </TabsTrigger>
            <TabsTrigger 
              value="permissions" 
              className="relative rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 data-[state=active]:text-gray-900 transition-colors overflow-visible"
            >
              <Key className="h-4 w-4 mr-2" />
              <span className="relative">
                Permissions
                {activeTab === "permissions" && (
                  <span className="absolute bottom-[-0.75rem] left-0 right-0 h-0.5 bg-blue-600"></span>
                )}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* General Tab */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update the user's basic information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
                <CardDescription>Manage user status and role</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as UserType['status'] })}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="blocked">Blocked</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="userGroup">Role</Label>
                    <Select value={formData.userGroup} onValueChange={(value) => setFormData({ ...formData, userGroup: value as UserType['userGroup'] })}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="agent">Manager</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="customer">Customer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <Label className="text-sm text-gray-600">Registration Date</Label>
                    <p className="text-sm font-medium mt-1">
                      {format(new Date(user.registrationDate), 'PPP')}
                    </p>
                  </div>
                  
                  <div>
                    <Label className="text-sm text-gray-600">Last Login</Label>
                    <p className="text-sm font-medium mt-1">
                      {user.lastLogin ? format(new Date(user.lastLogin), 'PPP') : 'Never'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Password Management</CardTitle>
                <CardDescription>Generate or update the user's password</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="password">New Password</Label>
                  <div className="flex space-x-2 mt-1">
                    <div className="relative flex-1">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password or generate one"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <Button type="button" onClick={generatePassword} variant="outline">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Generate
                    </Button>
                    {password && (
                      <Button type="button" onClick={copyPassword} variant="outline" size="icon">
                        <Copy className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h4 className="font-medium text-amber-900 mb-2">Password Requirements</h4>
                  <ul className="text-sm text-amber-800 space-y-1">
                    <li>• At least 8 characters long</li>
                    <li>• Contains uppercase and lowercase letters</li>
                    <li>• Contains at least one number</li>
                    <li>• Contains at least one special character</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Security</CardTitle>
                <CardDescription>Security settings and restrictions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Force Password Change</Label>
                    <p className="text-sm text-gray-600">User must change password on next login</p>
                  </div>
                  <Switch />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-gray-600">Require 2FA for account access</p>
                  </div>
                  <Switch />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-gray-600">Send security alerts to user email</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Permissions</CardTitle>
                <CardDescription>Configure what this user can access and do</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Access Dashboard</Label>
                      <p className="text-sm text-gray-600">Allow user to view the main dashboard</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Manage Users</Label>
                      <p className="text-sm text-gray-600">Create, edit, and delete other users</p>
                    </div>
                    <Switch />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>View Reports</Label>
                      <p className="text-sm text-gray-600">Access analytics and reports</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>System Settings</Label>
                      <p className="text-sm text-gray-600">Modify system-wide settings</p>
                    </div>
                    <Switch />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>File Management</Label>
                      <p className="text-sm text-gray-600">Upload, download, and manage files</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}