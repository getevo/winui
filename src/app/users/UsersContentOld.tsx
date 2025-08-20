"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { useDebounce } from "@/hooks/useDebounce";
import { Search, Calendar as CalendarIcon, ArrowUpDown, Trash2, Ban, User as UserIcon, RotateCcw, Settings, X, Plus, Check } from "lucide-react";
import { User } from "@/lib/database";

interface UserFilters {
  search: string;
  userGroup: string;
  status: string;
  dateRange?: DateRange;
}

interface UserSort {
  field: 'firstName' | 'lastName' | 'email' | 'registrationDate';
  direction: 'asc' | 'desc';
}

interface UsersContentProps {
  onOpenUserDetails?: (userId: string) => void;
}

interface ColumnVisibility {
  name: boolean;
  email: boolean;
  phone: boolean;
  userGroup: boolean;
  status: boolean;
  registrationDate: boolean;
  lastLogin: boolean;
}

const defaultColumnVisibility: ColumnVisibility = {
  name: true,
  email: true,
  phone: true,
  userGroup: true,
  status: true,
  registrationDate: true,
  lastLogin: false
};

export default function UsersContent({ onOpenUserDetails }: UsersContentProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [apiWorking, setApiWorking] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>(defaultColumnVisibility);
  const [showColumnToggle, setShowColumnToggle] = useState(false);
  
  const [filters, setFilters] = useState<UserFilters>({
    search: '',
    userGroup: '',
    status: '',
    dateRange: undefined,
  });
  
  const [sort, setSort] = useState<UserSort>({
    field: 'firstName',
    direction: 'asc'
  });
  
  const debouncedSearch = useDebounce(filters.search, 300);
  const scrollRef = useRef<HTMLDivElement>(null);
  const observer = useRef<IntersectionObserver | null>(null);
  
  // Load column visibility from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('users-table-columns');
    if (saved) {
      try {
        setColumnVisibility(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading column visibility:', error);
      }
    }
  }, []);
  
  // Save column visibility to localStorage
  const saveColumnVisibility = (newVisibility: ColumnVisibility) => {
    setColumnVisibility(newVisibility);
    localStorage.setItem('users-table-columns', JSON.stringify(newVisibility));
  };

  const lastUserElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  const fetchUsers = useCallback(async (pageNum: number, reset: boolean = false) => {
    setLoading(true);
    
    // For now, always use mock data until database issues are resolved
    console.log('Using mock data for users');
    setApiWorking(false);
    
    try {
      // Use mock data as fallback
      const mockUsers = Array.from({ length: 50 }, (_, i) => ({
        id: `mock-${i + (pageNum - 1) * 50}`,
        firstName: `User${i + (pageNum - 1) * 50}`,
        lastName: `Test${i + (pageNum - 1) * 50}`,
        email: `user${i + (pageNum - 1) * 50}@test.com`,
        registrationDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        userGroup: ['admin', 'user', 'agent', 'customer'][i % 4] as 'admin' | 'user' | 'agent' | 'customer',
        status: ['active', 'inactive', 'blocked'][i % 3] as 'active' | 'inactive' | 'blocked',
        avatar: undefined,
        phone: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        address: '123 Test St',
        company: 'Test Corp',
        lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
      }));
      
      if (reset) {
        setUsers(mockUsers);
      } else {
        setUsers(prev => [...prev, ...mockUsers]);
      }
      setTotal(1000);
      setHasMore(pageNum < 20);
    } catch (error) {
      console.error('Error with mock users:', error);
      setUsers([]);
      setHasMore(false);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters, sort]);
  
  // Initial load
  useEffect(() => {
    fetchUsers(1, true);
  }, []);

  // Reset and fetch when filters or sort change
  useEffect(() => {
    setPage(1);
    fetchUsers(1, true);
  }, [debouncedSearch, filters.userGroup, filters.status, filters.dateRange, sort, fetchUsers]);
  
  // Fetch more users when page changes
  useEffect(() => {
    if (page > 1) {
      fetchUsers(page);
    }
  }, [page, fetchUsers]);

  const handleSort = (field: UserSort['field']) => {
    setSort(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };
  
  const handleUserAction = async (userId: string, action: 'delete' | 'block' | 'open') => {
    switch (action) {
      case 'delete':
        try {
          await fetch(`/api/users/${userId}`, { method: 'DELETE' });
          setUsers(prev => prev.filter(u => u.id !== userId));
          setTotal(prev => prev - 1);
        } catch (error) {
          console.error('Error deleting user:', error);
        }
        break;
      case 'block':
        try {
          await fetch(`/api/users/${userId}/block`, { method: 'PATCH' });
          setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'blocked' as const } : u));
        } catch (error) {
          console.error('Error blocking user:', error);
        }
        break;
      case 'open':
        if (onOpenUserDetails) {
          onOpenUserDetails(userId);
        }
        break;
    }
  };
  
  const clearFilters = () => {
    setFilters({
      search: '',
      userGroup: '',
      status: '',
      dateRange: undefined,
    });
  };
  
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active": return "default";
      case "inactive": return "secondary";
      case "blocked": return "destructive";
      default: return "outline";
    }
  };
  
  const getUserGroupBadgeVariant = (group: string) => {
    switch (group) {
      case "admin": return "destructive";
      case "agent": return "default";
      case "user": return "secondary";
      case "customer": return "outline";
      default: return "outline";
    }
  };

  const SortableHeader = ({ field, children }: { field: UserSort['field']; children: React.ReactNode }) => (
    <th 
      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-50 select-none"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        <ArrowUpDown className="h-3 w-3" />
        {sort.field === field && (
          <span className="text-blue-600">
            {sort.direction === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </div>
    </th>
  );

  const UserRow = ({ user, isLast }: { user: User; isLast: boolean }) => (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <tr 
          ref={isLast ? lastUserElementRef : null}
          className="hover:bg-gray-50 cursor-pointer select-none"
          onDoubleClick={() => handleUserAction(user.id, 'open')}
        >
          <td className="px-6 py-4 whitespace-nowrap">
            <div className="flex items-center">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="text-xs">
                  {user.firstName[0]}{user.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </div>
              </div>
            </div>
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <div className="text-sm text-gray-900">{user.email}</div>
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <Badge variant={getUserGroupBadgeVariant(user.userGroup)} className="capitalize text-xs">
              {user.userGroup}
            </Badge>
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <Badge variant={getStatusBadgeVariant(user.status)} className="capitalize text-xs">
              {user.status}
            </Badge>
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {format(new Date(user.registrationDate), 'MMM dd, yyyy')}
          </td>
        </tr>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={() => handleUserAction(user.id, 'open')}>
          <UserIcon className="mr-2 h-4 w-4" />
          Open User
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => handleUserAction(user.id, 'block')}
          disabled={user.status === 'blocked'}
        >
          <Ban className="mr-2 h-4 w-4" />
          {user.status === 'blocked' ? 'Already Blocked' : 'Block User'}
        </ContextMenuItem>
        <ContextMenuItem 
          onClick={() => handleUserAction(user.id, 'delete')}
          className="text-red-600 focus:text-red-600"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete User
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );


  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b bg-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">User Management</h1>
            <p className="text-gray-600 mt-1">
              Manage and view all registered users
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Showing {users.length} of {total} users
            {!apiWorking && <span className="text-orange-600 ml-2">(Using demo data)</span>}
          </div>
        </div>
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search users..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="pl-10"
            />
          </div>
          
          <Select value={filters.userGroup || 'all'} onValueChange={(value) => setFilters(prev => ({ ...prev, userGroup: value === 'all' ? '' : value }))}>
            <SelectTrigger>
              <SelectValue placeholder="User Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Groups</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="agent">Agent</SelectItem>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={filters.status || 'all'} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value === 'all' ? '' : value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.dateRange?.from ? (
                  filters.dateRange.to ? (
                    `${format(filters.dateRange.from, "LLL dd")} - ${format(filters.dateRange.to, "LLL dd")}`
                  ) : (
                    format(filters.dateRange.from, "LLL dd, y")
                  )
                ) : (
                  "Date Range"
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={filters.dateRange?.from}
                selected={filters.dateRange}
                onSelect={(range) => setFilters(prev => ({ ...prev, dateRange: range }))}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
          
          <Button variant="outline" onClick={clearFilters}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Clear
          </Button>
        </div>
        
      </div>
      
      {/* User Table */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto" ref={scrollRef}>
          <div className="bg-white">
            {users.length === 0 && !loading ? (
              <div className="p-8 text-center text-gray-500">
                No users found matching your criteria.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <SortableHeader field="firstName">Name</SortableHeader>
                    <SortableHeader field="email">Email</SortableHeader>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Group
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <SortableHeader field="registrationDate">Registration Date</SortableHeader>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user, index) => (
                    <UserRow 
                      key={user.id} 
                      user={user} 
                      isLast={index === users.length - 1}
                    />
                  ))}
                </tbody>
              </table>
            )}
            
            {loading && (
              <div className="p-4 text-center text-gray-500">
                Loading more users...
              </div>
            )}
            
            {!hasMore && users.length > 0 && (
              <div className="p-4 text-center text-gray-400 text-sm">
                You&apos;ve reached the end of the list.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}