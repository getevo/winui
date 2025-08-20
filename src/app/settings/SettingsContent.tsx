"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  User,
  Shield,
  Bell,
  Palette,
  Globe,
  Server,
  Database,
  Users,
  Mail,
  HardDrive,
  Network,
  Clock,
  Image,
  Volume2,
  Monitor,
  Smartphone,
  Wifi,
  Lock,
  Key,
  UserCheck,
  AlertTriangle,
  Download,
  Upload
} from "lucide-react";

// Types for settings
interface SettingSection {
  id: string;
  label: string;
  icon: any;
  hasSubTabs?: boolean;
  subTabs?: SubTab[];
}

interface SubTab {
  id: string;
  label: string;
}

interface SettingItem {
  id: string;
  type: 'text' | 'number' | 'duration' | 'filesize' | 'image' | 'dropdown' | 'language' | 'country' | 'timezone' | 'switch';
  label: string;
  description?: string;
  value: any;
  options?: { value: string; label: string; flag?: string; icon?: string }[];
  placeholder?: string;
  min?: number;
  max?: number;
  unit?: string;
}

// Mock data for countries with flags
const countries = [
  { value: "US", label: "United States", flag: "🇺🇸" },
  { value: "GB", label: "United Kingdom", flag: "🇬🇧" },
  { value: "CA", label: "Canada", flag: "🇨🇦" },
  { value: "FR", label: "France", flag: "🇫🇷" },
  { value: "DE", label: "Germany", flag: "🇩🇪" },
  { value: "JP", label: "Japan", flag: "🇯🇵" },
  { value: "AU", label: "Australia", flag: "🇦🇺" },
  { value: "BR", label: "Brazil", flag: "🇧🇷" },
  { value: "CN", label: "China", flag: "🇨🇳" },
  { value: "IN", label: "India", flag: "🇮🇳" }
];

// Mock data for languages
const languages = [
  { value: "en", label: "English", icon: "🇺🇸" },
  { value: "es", label: "Español", icon: "🇪🇸" },
  { value: "fr", label: "Français", icon: "🇫🇷" },
  { value: "de", label: "Deutsch", icon: "🇩🇪" },
  { value: "it", label: "Italiano", icon: "🇮🇹" },
  { value: "pt", label: "Português", icon: "🇵🇹" },
  { value: "ru", label: "Русский", icon: "🇷🇺" },
  { value: "ja", label: "日本語", icon: "🇯🇵" },
  { value: "ko", label: "한국어", icon: "🇰🇷" },
  { value: "zh", label: "中文", icon: "🇨🇳" }
];

// Mock data for timezones
const timezones = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "Eastern Time (New York)" },
  { value: "America/Chicago", label: "Central Time (Chicago)" },
  { value: "America/Denver", label: "Mountain Time (Denver)" },
  { value: "America/Los_Angeles", label: "Pacific Time (Los Angeles)" },
  { value: "Europe/London", label: "Greenwich Mean Time (London)" },
  { value: "Europe/Paris", label: "Central European Time (Paris)" },
  { value: "Europe/Moscow", label: "Moscow Time (Moscow)" },
  { value: "Asia/Tokyo", label: "Japan Standard Time (Tokyo)" },
  { value: "Asia/Shanghai", label: "China Standard Time (Shanghai)" },
  { value: "Australia/Sydney", label: "Australian Eastern Time (Sydney)" }
];

const settingSections: SettingSection[] = [
  {
    id: "account",
    label: "Account",
    icon: User,
    hasSubTabs: true,
    subTabs: [
      { id: "profile", label: "Profile" },
      { id: "preferences", label: "Preferences" },
      { id: "privacy", label: "Privacy" }
    ]
  },
  {
    id: "system",
    label: "System",
    icon: Settings,
    hasSubTabs: true,
    subTabs: [
      { id: "general", label: "General" },
      { id: "performance", label: "Performance" },
      { id: "storage", label: "Storage" }
    ]
  },
  {
    id: "security",
    label: "Security",
    icon: Shield,
    hasSubTabs: true,
    subTabs: [
      { id: "authentication", label: "Authentication" },
      { id: "permissions", label: "Permissions" },
      { id: "audit", label: "Audit Log" }
    ]
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    hasSubTabs: false
  },
  {
    id: "appearance",
    label: "Appearance",
    icon: Palette,
    hasSubTabs: true,
    subTabs: [
      { id: "theme", label: "Theme" },
      { id: "layout", label: "Layout" },
      { id: "accessibility", label: "Accessibility" }
    ]
  },
  {
    id: "localization",
    label: "Localization",
    icon: Globe,
    hasSubTabs: false
  },
  {
    id: "network",
    label: "Network",
    icon: Wifi,
    hasSubTabs: true,
    subTabs: [
      { id: "connection", label: "Connection" },
      { id: "proxy", label: "Proxy" },
      { id: "firewall", label: "Firewall" }
    ]
  },
  {
    id: "backup",
    label: "Backup & Sync",
    icon: Database,
    hasSubTabs: false
  }
];

// Mock settings data
const mockSettings: { [key: string]: { [key: string]: SettingItem[] } } = {
  account: {
    profile: [
      {
        id: "username",
        type: "text",
        label: "Username",
        description: "Your unique username",
        value: "john_doe",
        placeholder: "Enter username"
      },
      {
        id: "display_name",
        type: "text",
        label: "Display Name",
        description: "Name shown to other users",
        value: "John Doe",
        placeholder: "Enter display name"
      },
      {
        id: "email",
        type: "text",
        label: "Email Address",
        description: "Primary email for notifications",
        value: "john@example.com",
        placeholder: "Enter email address"
      },
      {
        id: "avatar",
        type: "image",
        label: "Profile Picture",
        description: "Upload a profile picture",
        value: null
      }
    ],
    preferences: [
      {
        id: "language",
        type: "language",
        label: "Language",
        description: "Interface language",
        value: "en",
        options: languages
      },
      {
        id: "timezone",
        type: "timezone",
        label: "Timezone",
        description: "Your local timezone",
        value: "America/New_York",
        options: timezones
      },
      {
        id: "country",
        type: "country",
        label: "Country",
        description: "Your country of residence",
        value: "US",
        options: countries
      }
    ],
    privacy: [
      {
        id: "profile_visibility",
        type: "dropdown",
        label: "Profile Visibility",
        description: "Who can see your profile",
        value: "public",
        options: [
          { value: "public", label: "Public" },
          { value: "private", label: "Private" },
          { value: "friends", label: "Friends Only" }
        ]
      },
      {
        id: "show_online_status",
        type: "switch",
        label: "Show Online Status",
        description: "Display when you're online",
        value: true
      },
      {
        id: "allow_messages",
        type: "switch",
        label: "Allow Direct Messages",
        description: "Let others send you messages",
        value: true
      }
    ]
  },
  system: {
    general: [
      {
        id: "system_name",
        type: "text",
        label: "System Name",
        description: "Name for this system",
        value: "My NAS Server",
        placeholder: "Enter system name"
      },
      {
        id: "auto_start",
        type: "switch",
        label: "Auto Start Services",
        description: "Start services automatically on boot",
        value: true
      },
      {
        id: "check_updates",
        type: "switch",
        label: "Check for Updates",
        description: "Automatically check for system updates",
        value: true
      },
      {
        id: "update_interval",
        type: "duration",
        label: "Update Check Interval",
        description: "How often to check for updates",
        value: "24",
        unit: "hours"
      }
    ],
    performance: [
      {
        id: "max_cpu_usage",
        type: "number",
        label: "Maximum CPU Usage",
        description: "CPU usage limit (1-100%)",
        value: 80,
        min: 1,
        max: 100,
        unit: "%"
      },
      {
        id: "memory_limit",
        type: "filesize",
        label: "Memory Limit",
        description: "Maximum memory usage",
        value: "8192",
        unit: "MB"
      },
      {
        id: "enable_caching",
        type: "switch",
        label: "Enable Caching",
        description: "Use system caching for better performance",
        value: true
      },
      {
        id: "cache_size",
        type: "filesize",
        label: "Cache Size",
        description: "Amount of memory for caching",
        value: "2048",
        unit: "MB"
      }
    ],
    storage: [
      {
        id: "default_volume",
        type: "dropdown",
        label: "Default Volume",
        description: "Default storage volume",
        value: "volume1",
        options: [
          { value: "volume1", label: "Volume 1 (2TB)" },
          { value: "volume2", label: "Volume 2 (4TB)" },
          { value: "volume3", label: "Volume 3 (1TB)" }
        ]
      },
      {
        id: "auto_cleanup",
        type: "switch",
        label: "Auto Cleanup",
        description: "Automatically clean temporary files",
        value: false
      },
      {
        id: "cleanup_interval",
        type: "duration",
        label: "Cleanup Interval",
        description: "How often to run cleanup",
        value: "7",
        unit: "days"
      }
    ]
  },
  security: {
    authentication: [
      {
        id: "two_factor_auth",
        type: "switch",
        label: "Two-Factor Authentication",
        description: "Enable 2FA for added security",
        value: false
      },
      {
        id: "session_timeout",
        type: "duration",
        label: "Session Timeout",
        description: "Auto logout after inactivity",
        value: "30",
        unit: "minutes"
      },
      {
        id: "password_complexity",
        type: "dropdown",
        label: "Password Complexity",
        description: "Required password strength",
        value: "medium",
        options: [
          { value: "low", label: "Low" },
          { value: "medium", label: "Medium" },
          { value: "high", label: "High" }
        ]
      }
    ],
    permissions: [
      {
        id: "admin_approval",
        type: "switch",
        label: "Admin Approval Required",
        description: "Require admin approval for new users",
        value: true
      },
      {
        id: "guest_access",
        type: "switch",
        label: "Allow Guest Access",
        description: "Enable guest user accounts",
        value: false
      },
      {
        id: "default_permissions",
        type: "dropdown",
        label: "Default User Permissions",
        description: "Default permissions for new users",
        value: "read",
        options: [
          { value: "none", label: "No Access" },
          { value: "read", label: "Read Only" },
          { value: "write", label: "Read/Write" },
          { value: "admin", label: "Administrator" }
        ]
      }
    ],
    audit: [
      {
        id: "enable_audit_log",
        type: "switch",
        label: "Enable Audit Logging",
        description: "Log user actions and system events",
        value: true
      },
      {
        id: "log_retention",
        type: "duration",
        label: "Log Retention Period",
        description: "How long to keep audit logs",
        value: "90",
        unit: "days"
      },
      {
        id: "log_failed_attempts",
        type: "switch",
        label: "Log Failed Login Attempts",
        description: "Record failed authentication attempts",
        value: true
      }
    ]
  },
  notifications: [
    {
      id: "email_notifications",
      type: "switch",
      label: "Email Notifications",
      description: "Receive notifications via email",
      value: true
    },
    {
      id: "desktop_notifications",
      type: "switch",
      label: "Desktop Notifications",
      description: "Show desktop popup notifications",
      value: true
    },
    {
      id: "mobile_notifications",
      type: "switch",
      label: "Mobile Push Notifications",
      description: "Send notifications to mobile devices",
      value: false
    },
    {
      id: "notification_sound",
      type: "switch",
      label: "Notification Sounds",
      description: "Play sounds for notifications",
      value: true
    },
    {
      id: "quiet_hours_start",
      type: "text",
      label: "Quiet Hours Start",
      description: "Start time for quiet hours (HH:MM)",
      value: "22:00",
      placeholder: "22:00"
    },
    {
      id: "quiet_hours_end",
      type: "text",
      label: "Quiet Hours End",
      description: "End time for quiet hours (HH:MM)",
      value: "07:00",
      placeholder: "07:00"
    }
  ],
  appearance: {
    theme: [
      {
        id: "theme_mode",
        type: "dropdown",
        label: "Theme Mode",
        description: "Choose your preferred theme",
        value: "system",
        options: [
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
          { value: "system", label: "System Default" }
        ]
      },
      {
        id: "accent_color",
        type: "dropdown",
        label: "Accent Color",
        description: "Primary accent color",
        value: "blue",
        options: [
          { value: "blue", label: "Blue" },
          { value: "green", label: "Green" },
          { value: "purple", label: "Purple" },
          { value: "orange", label: "Orange" },
          { value: "red", label: "Red" }
        ]
      },
      {
        id: "wallpaper",
        type: "image",
        label: "Desktop Wallpaper",
        description: "Choose a wallpaper image",
        value: null
      }
    ],
    layout: [
      {
        id: "sidebar_width",
        type: "number",
        label: "Sidebar Width",
        description: "Width of the sidebar in pixels",
        value: 280,
        min: 200,
        max: 400,
        unit: "px"
      },
      {
        id: "show_minimap",
        type: "switch",
        label: "Show Minimap",
        description: "Display minimap in file explorer",
        value: false
      },
      {
        id: "compact_mode",
        type: "switch",
        label: "Compact Mode",
        description: "Use compact interface layout",
        value: false
      }
    ],
    accessibility: [
      {
        id: "high_contrast",
        type: "switch",
        label: "High Contrast Mode",
        description: "Increase contrast for better visibility",
        value: false
      },
      {
        id: "font_size",
        type: "number",
        label: "Font Size",
        description: "Base font size for the interface",
        value: 14,
        min: 10,
        max: 24,
        unit: "px"
      },
      {
        id: "reduce_animations",
        type: "switch",
        label: "Reduce Animations",
        description: "Minimize interface animations",
        value: false
      }
    ]
  },
  localization: [
    {
      id: "interface_language",
      type: "language",
      label: "Interface Language",
      description: "Language for the user interface",
      value: "en",
      options: languages
    },
    {
      id: "region",
      type: "country",
      label: "Region",
      description: "Your geographic region",
      value: "US",
      options: countries
    },
    {
      id: "system_timezone",
      type: "timezone",
      label: "System Timezone",
      description: "System timezone setting",
      value: "America/New_York",
      options: timezones
    },
    {
      id: "date_format",
      type: "dropdown",
      label: "Date Format",
      description: "Preferred date display format",
      value: "MM/DD/YYYY",
      options: [
        { value: "MM/DD/YYYY", label: "MM/DD/YYYY (US)" },
        { value: "DD/MM/YYYY", label: "DD/MM/YYYY (EU)" },
        { value: "YYYY-MM-DD", label: "YYYY-MM-DD (ISO)" },
        { value: "DD MMM YYYY", label: "DD MMM YYYY" }
      ]
    },
    {
      id: "time_format",
      type: "dropdown",
      label: "Time Format",
      description: "12 or 24 hour time format",
      value: "12",
      options: [
        { value: "12", label: "12 Hour (AM/PM)" },
        { value: "24", label: "24 Hour" }
      ]
    }
  ],
  network: {
    connection: [
      {
        id: "dhcp_enabled",
        type: "switch",
        label: "DHCP Enabled",
        description: "Use DHCP for IP configuration",
        value: true
      },
      {
        id: "static_ip",
        type: "text",
        label: "Static IP Address",
        description: "IP address (if DHCP disabled)",
        value: "192.168.1.100",
        placeholder: "192.168.1.100"
      },
      {
        id: "dns_servers",
        type: "text",
        label: "DNS Servers",
        description: "Comma-separated DNS server IPs",
        value: "8.8.8.8, 8.8.4.4",
        placeholder: "8.8.8.8, 8.8.4.4"
      },
      {
        id: "mtu_size",
        type: "number",
        label: "MTU Size",
        description: "Maximum transmission unit size",
        value: 1500,
        min: 576,
        max: 9000,
        unit: "bytes"
      }
    ],
    proxy: [
      {
        id: "enable_proxy",
        type: "switch",
        label: "Enable Proxy",
        description: "Use proxy server for connections",
        value: false
      },
      {
        id: "proxy_host",
        type: "text",
        label: "Proxy Host",
        description: "Proxy server hostname or IP",
        value: "",
        placeholder: "proxy.example.com"
      },
      {
        id: "proxy_port",
        type: "number",
        label: "Proxy Port",
        description: "Proxy server port",
        value: 8080,
        min: 1,
        max: 65535,
        unit: ""
      },
      {
        id: "proxy_auth",
        type: "switch",
        label: "Proxy Authentication",
        description: "Use authentication for proxy",
        value: false
      }
    ],
    firewall: [
      {
        id: "firewall_enabled",
        type: "switch",
        label: "Enable Firewall",
        description: "Enable built-in firewall protection",
        value: true
      },
      {
        id: "block_ping",
        type: "switch",
        label: "Block PING Requests",
        description: "Block incoming PING requests",
        value: false
      },
      {
        id: "allowed_ports",
        type: "text",
        label: "Allowed Ports",
        description: "Comma-separated list of allowed ports",
        value: "22, 80, 443, 5000",
        placeholder: "22, 80, 443, 5000"
      }
    ]
  },
  backup: [
    {
      id: "auto_backup",
      type: "switch",
      label: "Automatic Backup",
      description: "Enable automatic system backups",
      value: true
    },
    {
      id: "backup_interval",
      type: "duration",
      label: "Backup Interval",
      description: "How often to create backups",
      value: "24",
      unit: "hours"
    },
    {
      id: "backup_retention",
      type: "number",
      label: "Backup Retention",
      description: "Number of backups to keep",
      value: 30,
      min: 1,
      max: 365,
      unit: "backups"
    },
    {
      id: "backup_location",
      type: "dropdown",
      label: "Backup Location",
      description: "Where to store backups",
      value: "local",
      options: [
        { value: "local", label: "Local Storage" },
        { value: "external", label: "External Drive" },
        { value: "cloud", label: "Cloud Storage" },
        { value: "network", label: "Network Share" }
      ]
    },
    {
      id: "compress_backups",
      type: "switch",
      label: "Compress Backups",
      description: "Compress backup files to save space",
      value: true
    },
    {
      id: "encrypt_backups",
      type: "switch",
      label: "Encrypt Backups",
      description: "Encrypt backup files for security",
      value: false
    }
  ]
};

export default function SettingsContent() {
  const [selectedSection, setSelectedSection] = useState("account");
  const [selectedSubTab, setSelectedSubTab] = useState("profile");
  const [settings, setSettings] = useState(mockSettings);

  const currentSection = settingSections.find(s => s.id === selectedSection);
  const currentSettings = currentSection?.hasSubTabs 
    ? settings[selectedSection]?.[selectedSubTab] || []
    : settings[selectedSection] || [];

  const handleSettingChange = (settingId: string, value: any) => {
    setSettings(prev => {
      const newSettings = { ...prev };
      if (currentSection?.hasSubTabs) {
        if (!newSettings[selectedSection]) {
          newSettings[selectedSection] = {};
        }
        if (!newSettings[selectedSection][selectedSubTab]) {
          newSettings[selectedSection][selectedSubTab] = [];
        }
        newSettings[selectedSection][selectedSubTab] = newSettings[selectedSection][selectedSubTab].map(setting => 
          setting.id === settingId ? { ...setting, value } : setting
        );
      } else {
        newSettings[selectedSection] = (newSettings[selectedSection] as SettingItem[]).map(setting => 
          setting.id === settingId ? { ...setting, value } : setting
        );
      }
      return newSettings;
    });
  };

  const formatFileSize = (bytes: string | number) => {
    const num = typeof bytes === 'string' ? parseInt(bytes) : bytes;
    if (num >= 1024 * 1024 * 1024) {
      return `${(num / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    } else if (num >= 1024 * 1024) {
      return `${(num / (1024 * 1024)).toFixed(1)} MB`;
    } else if (num >= 1024) {
      return `${(num / 1024).toFixed(1)} KB`;
    }
    return `${num} B`;
  };

  const renderSettingInput = (setting: SettingItem) => {
    switch (setting.type) {
      case 'text':
        return (
          <Input
            value={setting.value || ''}
            onChange={(e) => handleSettingChange(setting.id, e.target.value)}
            placeholder={setting.placeholder}
            className="max-w-xs"
          />
        );

      case 'number':
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={setting.value || ''}
              onChange={(e) => handleSettingChange(setting.id, parseInt(e.target.value) || 0)}
              min={setting.min}
              max={setting.max}
              className="max-w-xs"
            />
            {setting.unit && <span className="text-sm text-gray-500">{setting.unit}</span>}
          </div>
        );

      case 'duration':
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={setting.value || ''}
              onChange={(e) => handleSettingChange(setting.id, e.target.value)}
              className="max-w-xs"
              min="1"
            />
            <span className="text-sm text-gray-500">{setting.unit}</span>
          </div>
        );

      case 'filesize':
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={setting.value || ''}
              onChange={(e) => handleSettingChange(setting.id, e.target.value)}
              className="max-w-xs"
              min="1"
            />
            <Select
              value={setting.unit || 'MB'}
              onValueChange={(unit) => {
                // Update the unit in the setting
                const newSettings = { ...settings };
                if (currentSection?.hasSubTabs) {
                  newSettings[selectedSection][selectedSubTab] = newSettings[selectedSection][selectedSubTab].map(s => 
                    s.id === setting.id ? { ...s, unit } : s
                  );
                } else {
                  newSettings[selectedSection] = (newSettings[selectedSection] as SettingItem[]).map(s => 
                    s.id === setting.id ? { ...s, unit } : s
                  );
                }
                setSettings(newSettings);
              }}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="B">B</SelectItem>
                <SelectItem value="KB">KB</SelectItem>
                <SelectItem value="MB">MB</SelectItem>
                <SelectItem value="GB">GB</SelectItem>
                <SelectItem value="TB">TB</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );

      case 'image':
        return (
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
              {setting.value ? (
                <img src={setting.value} alt="Preview" className="w-full h-full object-cover rounded-lg" />
              ) : (
                <Image className="w-6 h-6 text-gray-400" />
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // In a real app, this would open a file picker
                const fakeImageUrl = `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 1000)}`;
                handleSettingChange(setting.id, fakeImageUrl);
              }}
            >
              Choose Image
            </Button>
            {setting.value && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSettingChange(setting.id, null)}
              >
                Remove
              </Button>
            )}
          </div>
        );

      case 'dropdown':
        return (
          <Select
            value={setting.value}
            onValueChange={(value) => handleSettingChange(setting.id, value)}
          >
            <SelectTrigger className="max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'language':
        return (
          <Select
            value={setting.value}
            onValueChange={(value) => handleSettingChange(setting.id, value)}
          >
            <SelectTrigger className="max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <span>{option.icon}</span>
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'country':
        return (
          <Select
            value={setting.value}
            onValueChange={(value) => handleSettingChange(setting.id, value)}
          >
            <SelectTrigger className="max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <span>{option.flag}</span>
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'timezone':
        return (
          <Select
            value={setting.value}
            onValueChange={(value) => handleSettingChange(setting.id, value)}
          >
            <SelectTrigger className="max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'switch':
        return (
          <Switch
            checked={setting.value}
            onCheckedChange={(checked) => handleSettingChange(setting.id, checked)}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full flex bg-gray-50">
      {/* Left Sidebar - Vertical Tabs */}
      <div className="w-64 bg-white border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
        </div>
        <nav className="p-2">
          {settingSections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => {
                  setSelectedSection(section.id);
                  if (section.hasSubTabs && section.subTabs) {
                    setSelectedSubTab(section.subTabs[0].id);
                  }
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  selectedSection === section.id
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{section.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3 mb-2">
            {currentSection && (
              <>
                <currentSection.icon className="w-6 h-6 text-gray-600" />
                <h1 className="text-2xl font-semibold text-gray-900">{currentSection.label}</h1>
              </>
            )}
          </div>
          
          {/* Horizontal Sub-tabs */}
          {currentSection?.hasSubTabs && currentSection.subTabs && (
            <Tabs value={selectedSubTab} onValueChange={setSelectedSubTab}>
              <TabsList className="grid w-full max-w-md grid-cols-3">
                {currentSection.subTabs.map((subTab) => (
                  <TabsTrigger key={subTab.id} value={subTab.id} className="text-sm">
                    {subTab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}
        </div>

        {/* Settings Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl space-y-6">
            {currentSettings.map((setting) => (
              <Card key={setting.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <Label htmlFor={setting.id} className="text-sm font-medium text-gray-900">
                        {setting.label}
                      </Label>
                      {setting.description && (
                        <p className="text-sm text-gray-500 mt-1">{setting.description}</p>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      {renderSettingInput(setting)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}