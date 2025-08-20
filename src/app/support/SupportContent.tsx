"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Send,
  Paperclip,
  Search,
  User,
  Settings,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Users,
  Building,
  X,
  Check,
  ChevronDown
} from "lucide-react";
import { format } from "date-fns";

interface SupportUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  status: "online" | "offline" | "away";
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderType: "customer" | "agent";
  message: string;
  timestamp: Date;
  avatar?: string;
}

interface TicketDetails {
  id: string;
  status: "open" | "in_progress" | "pending" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  createdAt: Date;
  assignedTo: string[];
  department: string;
  snoozedUntil?: Date;
  tags: string[];
  customerInfo: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    company?: string;
  };
}

// Available support agents for assignment
const availableAgents = [
  { id: "agent1", name: "Alex Support", email: "alex@company.com", department: "Technical Support" },
  { id: "agent2", name: "Sarah Tech", email: "sarah@company.com", department: "Technical Support" },
  { id: "agent3", name: "Mike Support", email: "mike@company.com", department: "Technical Support" },
  { id: "agent4", name: "Tom Support", email: "tom@company.com", department: "Technical Support" },
  { id: "agent5", name: "Lisa Support", email: "lisa@company.com", department: "Technical Support" },
  { id: "agent6", name: "John Technical", email: "john@company.com", department: "Technical Support" },
  { id: "agent7", name: "Emma Support", email: "emma@company.com", department: "Billing" },
  { id: "agent8", name: "David Sales", email: "david@company.com", department: "Sales" }
];

// Available tags for tickets
const availableTags = [
  "urgent", "file-manager", "permissions", "upload", "performance", "backup", 
  "configuration", "resolved", "closed", "optimization", "network", "storage",
  "security", "billing", "sales", "technical", "general", "bug", "feature-request",
  "documentation", "training", "hardware", "software", "api", "integration"
];

const mockUsers: SupportUser[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    lastMessage: "I'm having trouble accessing the file manager. It keeps showing an error message.",
    lastMessageTime: new Date("2025-02-19 10:30"),
    unreadCount: 2,
    status: "online"
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    lastMessage: "The upload speed seems very slow today",
    lastMessageTime: new Date("2025-02-19 09:15"),
    unreadCount: 0,
    status: "offline"
  },
  {
    id: "3",
    name: "Mike Johnson",
    email: "mike@example.com",
    lastMessage: "Thank you for your help with the permissions issue",
    lastMessageTime: new Date("2025-02-18 16:45"),
    unreadCount: 1,
    status: "away"
  },
  {
    id: "4",
    name: "Sarah Wilson",
    email: "sarah@example.com",
    lastMessage: "Can you help me with backup configuration?",
    lastMessageTime: new Date("2025-02-18 14:20"),
    unreadCount: 0,
    status: "online"
  },
  {
    id: "5",
    name: "David Brown",
    email: "david@example.com",
    lastMessage: "The system is running much better now, thanks!",
    lastMessageTime: new Date("2025-02-17 11:30"),
    unreadCount: 0,
    status: "offline"
  }
];

const mockMessages: { [userId: string]: ChatMessage[] } = {
  "1": [
    {
      id: "1",
      senderId: "1",
      senderName: "John Doe",
      senderType: "customer",
      message: "Hi, I'm having trouble accessing the file manager. It keeps showing an error message.",
      timestamp: new Date("2025-02-19 10:30"),
    },
    {
      id: "2",
      senderId: "agent1",
      senderName: "Alex Support",
      senderType: "agent",
      message: "Hello John! I'm sorry to hear you're experiencing issues. Can you tell me what error message you're seeing?",
      timestamp: new Date("2025-02-19 10:32"),
    },
    {
      id: "3",
      senderId: "1",
      senderName: "John Doe",
      senderType: "customer",
      message: "It says 'Permission denied' when I try to open any folder.",
      timestamp: new Date("2025-02-19 10:35"),
    },
    {
      id: "4",
      senderId: "agent1",
      senderName: "Alex Support",
      senderType: "agent",
      message: "I see the issue. Let me check your account permissions. This should be resolved shortly.",
      timestamp: new Date("2025-02-19 10:37"),
    },
  ],
  "2": [
    {
      id: "5",
      senderId: "2",
      senderName: "Jane Smith",
      senderType: "customer",
      message: "The upload speed seems very slow today",
      timestamp: new Date("2025-02-19 09:15"),
    }
  ]
};

const mockTicketDetails: { [userId: string]: TicketDetails } = {
  "1": {
    id: "TK-2024-001",
    status: "in_progress",
    priority: "high",
    createdAt: new Date("2025-02-19 10:30"),
    assignedTo: ["Alex Support", "Sarah Tech"],
    department: "Technical Support",
    tags: ["file-manager", "permissions", "urgent"],
    customerInfo: {
      name: "John Doe",
      email: "john@example.com",
      phone: "+1 (555) 123-4567",
      location: "New York, NY",
      company: "Acme Corp"
    }
  },
  "2": {
    id: "TK-2024-002",
    status: "open",
    priority: "medium",
    createdAt: new Date("2025-02-19 09:15"),
    assignedTo: ["Mike Support"],
    department: "Technical Support",
    tags: ["upload", "performance"],
    customerInfo: {
      name: "Jane Smith",
      email: "jane@example.com",
      phone: "+1 (555) 987-6543",
      location: "San Francisco, CA",
      company: "TechStart Inc"
    }
  },
  "3": {
    id: "TK-2024-003",
    status: "resolved",
    priority: "low",
    createdAt: new Date("2025-02-18 16:45"),
    assignedTo: ["Tom Support"],
    department: "Technical Support",
    tags: ["permissions", "resolved"],
    customerInfo: {
      name: "Mike Johnson",
      email: "mike@example.com",
      phone: "+1 (555) 456-7890",
      location: "Chicago, IL",
      company: "Johnson & Associates"
    }
  },
  "4": {
    id: "TK-2024-004",
    status: "open",
    priority: "medium",
    createdAt: new Date("2025-02-18 14:20"),
    assignedTo: ["Lisa Support"],
    department: "Technical Support",
    tags: ["backup", "configuration"],
    customerInfo: {
      name: "Sarah Wilson",
      email: "sarah@example.com",
      phone: "+1 (555) 234-5678",
      location: "Seattle, WA",
      company: "Wilson Tech Solutions"
    }
  },
  "5": {
    id: "TK-2024-005",
    status: "closed",
    priority: "low",
    createdAt: new Date("2025-02-17 11:30"),
    assignedTo: ["Alex Support"],
    department: "Technical Support",
    tags: ["performance", "optimization", "closed"],
    customerInfo: {
      name: "David Brown",
      email: "david@example.com",
      phone: "+1 (555) 345-6789",
      location: "Austin, TX",
      company: "Brown Industries"
    }
  }
};

export default function SupportContent() {
  const [selectedUserId, setSelectedUserId] = useState<string>("1");
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [ticketChanges, setTicketChanges] = useState<Partial<TicketDetails>>({});
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [showTagDialog, setShowTagDialog] = useState(false);
  const [tagSearchTerm, setTagSearchTerm] = useState("");
  const [newTag, setNewTag] = useState("");
  const [showCustomerDetails, setShowCustomerDetails] = useState(false);

  const selectedUser = mockUsers.find(u => u.id === selectedUserId);
  const selectedMessages = mockMessages[selectedUserId] || [];
  const selectedTicket = mockTicketDetails[selectedUserId];

  const filteredUsers = mockUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      // Add message logic here
      setNewMessage("");
    }
  };

  const handleTicketChange = (field: keyof TicketDetails, value: string | string[]) => {
    setTicketChanges(prev => ({
      ...prev,
      [field]: value
    }));
    setHasUnsavedChanges(true);
  };

  const handleSaveTicket = () => {
    if (selectedTicket && Object.keys(ticketChanges).length > 0) {
      // In a real app, this would make an API call
      console.log('Saving ticket changes:', ticketChanges);
      
      // Update mock data (in real app, this would be handled by state management)
      Object.assign(mockTicketDetails[selectedUserId], ticketChanges);
      
      setTicketChanges({});
      setHasUnsavedChanges(false);
    }
  };

  const getCurrentTicketValue = (field: keyof TicketDetails) => {
    return ticketChanges[field] !== undefined ? ticketChanges[field] : selectedTicket?.[field];
  };

  const handleUserChange = (userId: string) => {
    // Reset unsaved changes when switching users
    setTicketChanges({});
    setHasUnsavedChanges(false);
    setSelectedUserId(userId);
  };

  const handleAssignUser = (agent: typeof availableAgents[0]) => {
    if (selectedTicket) {
      const currentAssigned = getCurrentTicketValue('assignedTo') as string[] || [];
      if (!currentAssigned.includes(agent.name)) {
        const newAssigned = [...currentAssigned, agent.name];
        handleTicketChange('assignedTo', newAssigned);
      }
      setShowUserDialog(false);
      setUserSearchTerm("");
    }
  };

  const handleUnassignUser = (userName: string) => {
    if (selectedTicket) {
      const currentAssigned = getCurrentTicketValue('assignedTo') as string[] || [];
      const newAssigned = currentAssigned.filter(name => name !== userName);
      handleTicketChange('assignedTo', newAssigned);
    }
  };

  const handleAddTag = (tag: string) => {
    if (selectedTicket && tag.trim()) {
      const currentTags = getCurrentTicketValue('tags') as string[] || [];
      if (!currentTags.includes(tag.trim().toLowerCase())) {
        const newTags = [...currentTags, tag.trim().toLowerCase()];
        handleTicketChange('tags', newTags);
      }
      setNewTag("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    if (selectedTicket) {
      const currentTags = getCurrentTicketValue('tags') as string[] || [];
      const newTags = currentTags.filter(t => t !== tag);
      handleTicketChange('tags', newTags);
    }
  };

  const filteredAgents = availableAgents.filter(agent =>
    agent.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    agent.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    agent.department.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  const filteredAvailableTags = availableTags.filter(tag =>
    tag.toLowerCase().includes(tagSearchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-green-500";
      case "away": return "bg-yellow-500";
      case "offline": return "bg-gray-400";
      default: return "bg-gray-400";
    }
  };


  return (
    <div className="h-full flex bg-gray-50">
      {/* Left Sidebar - User List */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {/* Search Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedUserId === user.id ? "bg-blue-50 border-blue-200" : ""
              }`}
              onClick={() => handleUserChange(user.id)}
            >
              <div className="flex items-start gap-3">
                <div className="relative">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className="text-sm">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(user.status)}`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {user.name}
                    </h4>
                    <span className="text-xs text-gray-500">
                      {format(user.lastMessageTime, "HH:mm")}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 truncate mb-1">
                    {user.lastMessage}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{user.email}</span>
                    {user.unreadCount > 0 && (
                      <Badge variant="destructive" className="text-xs px-2 py-0">
                        {user.unreadCount}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Center - Chat Window */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        {selectedUser && (
          <div className="p-4 border-b border-gray-200 bg-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={selectedUser.avatar} />
                    <AvatarFallback>
                      {selectedUser.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(selectedUser.status)}`} />
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900">{selectedUser.name}</h3>
                  <p className="text-sm text-gray-500 capitalize">{selectedUser.status}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {selectedMessages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.senderType === "agent" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-3 max-w-lg ${message.senderType === "agent" ? "flex-row-reverse" : ""}`}>
                <Avatar className="w-8 h-8">
                  <AvatarImage src={message.avatar} />
                  <AvatarFallback className="text-xs">
                    {message.senderName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className={`space-y-1 ${message.senderType === "agent" ? "items-end" : "items-start"} flex flex-col`}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-700">
                      {message.senderName}
                    </span>
                    <span className="text-xs text-gray-500">
                      {format(message.timestamp, "HH:mm")}
                    </span>
                  </div>
                  
                  <div
                    className={`rounded-lg p-3 ${
                      message.senderType === "agent"
                        ? "bg-blue-500 text-white"
                        : "bg-white text-gray-900 border border-gray-200"
                    }`}
                  >
                    <p className="text-sm">{message.message}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Chat Input */}
        {selectedUser && (
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex gap-2">
              <Button variant="ghost" size="sm">
                <Paperclip className="w-4 h-4" />
              </Button>
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1"
              />
              <Button onClick={handleSendMessage}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar - Ticket Details */}
      {selectedTicket && (
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* Ticket Header */}
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-1">
                Ticket Details
              </h3>
              <p className="text-xs text-gray-600">#{selectedTicket.id}</p>
            </div>

            {/* Status & Priority */}
            <div className="space-y-2">
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">
                  Status
                </label>
                <Select 
                  value={getCurrentTicketValue('status') as string}
                  onValueChange={(value) => handleTicketChange('status', value)}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">
                  Priority
                </label>
                <Select 
                  value={getCurrentTicketValue('priority') as string}
                  onValueChange={(value) => handleTicketChange('priority', value)}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Department */}
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                Department
              </label>
              <Select 
                value={getCurrentTicketValue('department') as string}
                onValueChange={(value) => handleTicketChange('department', value)}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technical Support">Technical Support</SelectItem>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Billing">Billing</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                </SelectContent>
              </Select>
            </div>


            {/* Assigned Users */}
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                Assigned To
              </label>
              <div className="space-y-1">
                {(getCurrentTicketValue('assignedTo') as string[] || []).map((assignee, index) => (
                  <div key={index} className="flex items-center justify-between gap-2 p-1.5 bg-gray-50 rounded">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3 h-3 text-gray-500" />
                      <span className="text-xs">{assignee}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUnassignUser(assignee)}
                      className="h-auto p-0.5 text-gray-500 hover:text-red-600"
                    >
                      <X className="w-2.5 h-2.5" />
                    </Button>
                  </div>
                ))}
                
                <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full h-7 text-xs">
                      + Assign User
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md z-[99999]" style={{ zIndex: 99999 }}>
                    <DialogHeader>
                      <DialogTitle>Assign User to Ticket</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {/* Search Input */}
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input
                          placeholder="Search agents..."
                          value={userSearchTerm}
                          onChange={(e) => setUserSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      
                      {/* Agent List */}
                      <div className="max-h-60 overflow-y-auto space-y-1">
                        {filteredAgents.map((agent) => {
                          const isAssigned = (getCurrentTicketValue('assignedTo') as string[] || []).includes(agent.name);
                          return (
                            <div
                              key={agent.id}
                              className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                                isAssigned 
                                  ? 'bg-green-50 border-green-200' 
                                  : 'hover:bg-gray-50 border-gray-200'
                              }`}
                              onClick={() => !isAssigned && handleAssignUser(agent)}
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-xs font-medium text-blue-600">
                                      {agent.name.split(' ').map(n => n[0]).join('')}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{agent.name}</p>
                                    <p className="text-xs text-gray-500">{agent.department}</p>
                                  </div>
                                </div>
                              </div>
                              {isAssigned && (
                                <Check className="w-4 h-4 text-green-600" />
                              )}
                            </div>
                          );
                        })}
                        {filteredAgents.length === 0 && (
                          <p className="text-sm text-gray-500 text-center py-4">
                            No agents found matching your search.
                          </p>
                        )}
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Snooze */}
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                Snooze Ticket
              </label>
              <Select>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10m">10 minutes</SelectItem>
                  <SelectItem value="30m">30 minutes</SelectItem>
                  <SelectItem value="1h">1 hour</SelectItem>
                  <SelectItem value="4h">4 hours</SelectItem>
                  <SelectItem value="1d">1 day</SelectItem>
                  <SelectItem value="1w">1 week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Customer Information */}
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                Customer Information
              </label>
              <div className="bg-gray-50 rounded-lg p-2">
                {/* Always visible basic info */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3 h-3 text-gray-500" />
                    <span className="text-xs">{selectedTicket.customerInfo.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-gray-500" />
                    <span className="text-xs">{selectedTicket.customerInfo.email}</span>
                  </div>
                </div>
                
                {/* Collapsible additional details */}
                {showCustomerDetails && (
                  <div className="mt-2 pt-1 border-t border-gray-300 space-y-1">
                    {selectedTicket.customerInfo.phone && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-gray-500" />
                        <span className="text-xs">{selectedTicket.customerInfo.phone}</span>
                      </div>
                    )}
                    {selectedTicket.customerInfo.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-gray-500" />
                        <span className="text-xs">{selectedTicket.customerInfo.location}</span>
                      </div>
                    )}
                    {selectedTicket.customerInfo.company && (
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3 h-3 text-gray-500" />
                        <span className="text-xs">{selectedTicket.customerInfo.company}</span>
                      </div>
                    )}
                  </div>
                )}
                
                {!showCustomerDetails && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCustomerDetails(true)}
                    className="w-full mt-1 h-7 text-xs"
                  >
                    More info
                  </Button>
                )}
              </div>
            </div>

            {/* Created Date */}
            <div>
              <div className="flex items-center gap-1.5 text-xs text-gray-600">
                <Calendar className="w-3 h-3" />
                <span>Created: {format(selectedTicket.createdAt, "MMM dd, yyyy HH:mm")}</span>
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                Tags
              </label>
              <div className="space-y-1">
                <div className="flex flex-wrap gap-1 mb-1">
                  {(getCurrentTicketValue('tags') as string[] || []).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs flex items-center gap-1">
                      {tag}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveTag(tag)}
                        className="h-auto p-0 ml-1 text-gray-500 hover:text-red-600"
                      >
                        <X className="w-2 h-2" />
                      </Button>
                    </Badge>
                  ))}
                </div>
                
                <Input
                  placeholder="Type tags separated by commas..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      const tags = newTag.split(',').map(tag => tag.trim()).filter(tag => tag);
                      tags.forEach(tag => handleAddTag(tag));
                      setNewTag("");
                    }
                  }}
                  onBlur={() => {
                    if (newTag.trim()) {
                      const tags = newTag.split(',').map(tag => tag.trim()).filter(tag => tag);
                      tags.forEach(tag => handleAddTag(tag));
                      setNewTag("");
                    }
                  }}
                  className="text-xs h-7"
                />
                <p className="text-[10px] text-gray-500">Press Enter or comma to add tags</p>
              </div>
            </div>
          </div>
          
          {/* Save Button - Fixed at Bottom */}
          <div className="p-3 border-t border-gray-200 bg-white">
            <Button 
              onClick={handleSaveTicket}
              disabled={!hasUnsavedChanges}
              size="sm"
              className="w-full h-8 text-xs"
              variant={hasUnsavedChanges ? "default" : "outline"}
            >
              {hasUnsavedChanges ? "Save Changes" : "No Changes"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}