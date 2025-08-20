"use client";

import { useState, useEffect, useCallback, useRef, useMemo, memo } from "react";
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
import { Search, Calendar as CalendarIcon, ArrowUpDown, Trash2, Ban, User as UserIcon, Settings, X, Plus, Check, ChevronUp, ChevronDown, MoreHorizontal, SortAsc, SortDesc, RotateCcw, EyeOff } from "lucide-react";
import { User } from "@/lib/database";
import { badgeVariants } from "@/lib/colors";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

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

interface UsersContentProps {
  onOpenUserDetails?: (user: User) => void;
}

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

  // Memoized callbacks to prevent unnecessary re-renders
  const handleUserSelect = useCallback((userId: string, selected: boolean) => {
    setSelectedUsers(prev => {
      const newSelected = new Set(prev);
      if (selected) {
        newSelected.add(userId);
      } else {
        newSelected.delete(userId);
      }
      return newSelected;
    });
  }, []);

  // Load column visibility and sort from localStorage on mount
  useEffect(() => {
    const savedColumns = localStorage.getItem('users-table-columns');
    if (savedColumns) {
      try {
        setColumnVisibility(JSON.parse(savedColumns));
      } catch (error) {
        console.error('Error loading column visibility:', error);
      }
    }
    
    const savedSort = localStorage.getItem('users-table-sort');
    if (savedSort) {
      try {
        setSort(JSON.parse(savedSort));
      } catch (error) {
        console.error('Error loading sort preferences:', error);
      }
    }
  }, []);
  
  // Save column visibility to localStorage
  const saveColumnVisibility = (newVisibility: ColumnVisibility) => {
    setColumnVisibility(newVisibility);
    localStorage.setItem('users-table-columns', JSON.stringify(newVisibility));
  };
  
  // Save sort preferences to localStorage
  const saveSortPreferences = (newSort: UserSort) => {
    setSort(newSort);
    localStorage.setItem('users-table-sort', JSON.stringify(newSort));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowColumnToggle(false);
    };
    
    if (showColumnToggle) {
      document.addEventListener('click', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showColumnToggle]);

  const lastUserElementRef = useCallback((node: HTMLTableRowElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  // Generate mock data once and cache it
  const allMockUsers = useMemo(() => {
    return Array.from({ length: 1000 }, (_, i) => ({
      id: `mock-${i}`,
      firstName: `User${i}`,
      lastName: `Test${i}`,
      email: `user${i}@test.com`,
      registrationDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      userGroup: ['admin', 'user', 'agent', 'customer'][i % 4] as 'admin' | 'user' | 'agent' | 'customer',
      status: ['active', 'inactive', 'blocked'][i % 3] as 'active' | 'inactive' | 'blocked',
      avatar: undefined,
      phone: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      address: '123 Test St',
      company: 'Test Corp',
      lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
    }));
  }, []);

  // Optimize filtering and sorting with useMemo
  const filteredAndSortedUsers = useMemo(() => {
    // Apply filters
    let filtered = allMockUsers.filter(user => {
      // Search filter (name and email)
      if (debouncedSearch) {
        const searchTerm = debouncedSearch.toLowerCase();
        const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
        const email = user.email.toLowerCase();
        if (!fullName.includes(searchTerm) && !email.includes(searchTerm)) {
          return false;
        }
      }
      
      // Status filter
      if (filters.status && user.status !== filters.status) {
        return false;
      }
      
      // User group filter
      if (filters.userGroup && user.userGroup !== filters.userGroup) {
        return false;
      }
      
      return true;
    });

    // Apply sorting
    filtered.sort((a, b) => {
      let aVal = a[sort.field];
      let bVal = b[sort.field];
      
      if (sort.field === 'registrationDate') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      
      if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [allMockUsers, debouncedSearch, filters, sort]);

  const fetchUsers = useCallback(async (pageNum: number, reset: boolean = false) => {
    setLoading(true);
    
    try {
      // Use pre-filtered and sorted data
      const startIndex = (pageNum - 1) * 50;
      const endIndex = startIndex + 50;
      const mockUsers = filteredAndSortedUsers.slice(startIndex, endIndex);
      
      // Use requestIdleCallback for better performance if available
      await new Promise(resolve => {
        if (typeof requestIdleCallback !== 'undefined') {
          requestIdleCallback(resolve);
        } else {
          setTimeout(resolve, 1);
        }
      });
      
      if (reset) {
        setUsers(mockUsers);
      } else {
        setUsers(prev => {
          // Create a map of existing user IDs to avoid duplicates
          const existingIds = new Set(prev.map(user => user.id));
          const newUsers = mockUsers.filter(user => !existingIds.has(user.id));
          return [...prev, ...newUsers];
        });
      }
      setTotal(filteredAndSortedUsers.length);
      setHasMore(endIndex < filteredAndSortedUsers.length);
    } catch (error) {
      setUsers([]);
      setHasMore(false);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [filteredAndSortedUsers]);
  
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
    const newSort = {
      field,
      direction: (sort.field === field && sort.direction === 'asc' ? 'desc' : 'asc') as 'asc' | 'desc'
    };
    saveSortPreferences(newSort);
  };
  
  const handleSortAction = (field: UserSort['field'], action: 'asc' | 'desc' | 'reset' | 'hide') => {
    switch (action) {
      case 'asc':
        saveSortPreferences({ field, direction: 'asc' });
        break;
      case 'desc':
        saveSortPreferences({ field, direction: 'desc' });
        break;
      case 'reset':
        saveSortPreferences({ field: 'firstName', direction: 'asc' });
        break;
      case 'hide':
        const newVisibility = { ...columnVisibility };
        if (field === 'firstName' || field === 'lastName') {
          newVisibility.name = false;
        } else if (field === 'registrationDate') {
          newVisibility.registrationDate = false;
        } else {
          newVisibility[field as keyof ColumnVisibility] = false;
        }
        saveColumnVisibility(newVisibility);
        break;
    }
  };
  
  const handleUserAction = useCallback(async (user: User, action: 'delete' | 'block' | 'open') => {
    switch (action) {
      case 'delete':
        setUsers(prev => prev.filter(u => u.id !== user.id));
        setTotal(prev => prev - 1);
        break;
      case 'block':
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'blocked' as const } : u));
        break;
      case 'open':
        if (onOpenUserDetails) {
          onOpenUserDetails(user);
        }
        break;
    }
  }, [onOpenUserDetails]);

  const optimizedHandleUserAction = useCallback(async (user: User, action: 'delete' | 'block' | 'open') => {
    handleUserAction(user, action);
  }, [handleUserAction]);
  
  const clearFilters = () => {
    setFilters({
      search: '',
      userGroup: '',
      status: '',
      dateRange: undefined,
    });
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

  const SortableHeader = memo(({ field, children }: { field: UserSort['field']; children: React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    
    const handleSortActionWithDelay = useCallback((field: UserSort['field'], action: 'asc' | 'desc' | 'reset' | 'hide') => {
      // Close dropdown first
      setIsOpen(false);
      // Use requestAnimationFrame for better performance
      requestAnimationFrame(() => {
        handleSortAction(field, action);
      });
    }, [field]);
    
    const handleOpenChange = useCallback((open: boolean) => {
      setIsOpen(open);
    }, []);
    
    const handleMouseEnter = useCallback(() => setIsHovered(true), []);
    const handleMouseLeave = useCallback(() => setIsHovered(false), []);
    
    const handleClick = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
      setIsOpen(true);
    }, []);
    
    return (
      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
        <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
          <DropdownMenuTrigger asChild>
            <div 
              className={cn(
                "flex items-center justify-between group cursor-pointer w-full transition-all duration-150 rounded-sm px-2 py-1 -mx-2 -my-1 will-change-auto",
                isHovered || isOpen ? "bg-gray-100 text-gray-800" : "hover:text-gray-700"
              )}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onClick={handleClick}
            >
              <div className="flex items-center space-x-1">
                <span>{children}</span>
                {sort.field === field ? (
                  sort.direction === 'asc' ? (
                    <ChevronUp className="h-3 w-3 text-blue-600" />
                  ) : (
                    <ChevronDown className="h-3 w-3 text-blue-600" />
                  )
                ) : (
                  <ArrowUpDown className={cn(
                    "h-3 w-3 transition-opacity duration-200",
                    isHovered || isOpen ? "opacity-80" : "opacity-40 group-hover:opacity-60"
                  )} />
                )}
              </div>
              <MoreHorizontal className={cn(
                "h-3 w-3 transition-opacity duration-200",
                isHovered || isOpen ? "opacity-100" : "opacity-60 group-hover:opacity-100"
              )} />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            align="end" 
            className="z-[9999] transform-gpu" 
            onCloseAutoFocus={(e) => e.preventDefault()}
            onEscapeKeyDown={(e) => e.preventDefault()}
            onPointerDownOutside={(e) => {
              // Only close if clicking outside the header area
              const target = e.target as Element;
              if (!target.closest('th')) {
                setIsOpen(false);
              } else {
                e.preventDefault();
              }
            }}
          >
            <DropdownMenuItem 
              onClick={(e) => {
                e.stopPropagation();
                handleSortActionWithDelay(field, 'asc');
              }}
            >
              <SortAsc className="mr-2 h-4 w-4" />
              Sort Ascending
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={(e) => {
                e.stopPropagation();
                handleSortActionWithDelay(field, 'desc');
              }}
            >
              <SortDesc className="mr-2 h-4 w-4" />
              Sort Descending
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={(e) => {
                e.stopPropagation();
                handleSortActionWithDelay(field, 'reset');
              }}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset Sort
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={(e) => {
                e.stopPropagation();
                handleSortActionWithDelay(field, 'hide');
              }}
            >
              <EyeOff className="mr-2 h-4 w-4" />
              Hide Column
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </th>
    );
  });

  // Global double-click handler outside of UserRow to prevent re-initialization
  const clickCountsRef = useRef<Map<string, number>>(new Map());
  const clickTimersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const handleUserRowClick = useCallback((user: User, e: React.MouseEvent) => {
    const userId = user.id;
    
    // Don't trigger double-click if user is selecting text
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      return;
    }
    
    // Clear any existing timer for this user
    const existingTimer = clickTimersRef.current.get(userId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      clickTimersRef.current.delete(userId);
    }

    // Increment click count for this user
    const currentCount = (clickCountsRef.current.get(userId) || 0) + 1;
    clickCountsRef.current.set(userId, currentCount);

    if (currentCount === 2) {
      // Only prevent default and stop propagation for double-click action
      e.preventDefault();
      e.stopPropagation();
      optimizedHandleUserAction(user, 'open');
      clickCountsRef.current.delete(userId);
    } else {
      const timer = setTimeout(() => {
        clickCountsRef.current.delete(userId);
        clickTimersRef.current.delete(userId);
      }, 500);
      clickTimersRef.current.set(userId, timer);
    }
  }, [optimizedHandleUserAction]);

  // Cleanup effect for global timers
  useEffect(() => {
    return () => {
      clickTimersRef.current.forEach(timer => clearTimeout(timer));
      clickTimersRef.current.clear();
      clickCountsRef.current.clear();
    };
  }, []);

  const UserRow = memo(({ user, isLast, isSelected, onSelect, onUserAction }: { 
    user: User; 
    isLast: boolean;
    isSelected: boolean;
    onSelect: (userId: string, selected: boolean) => void;
    onUserAction: (user: User, action: 'delete' | 'block' | 'open') => void;
  }) => {
    const statusBadgeStyle = useMemo(() => getStatusBadgeStyle(user.status), [user.status]);
    const userGroupBadgeStyle = useMemo(() => getUserGroupBadgeStyle(user.userGroup), [user.userGroup]);
    const formattedRegistrationDate = useMemo(() => 
      format(new Date(user.registrationDate), 'dd MMM, yyyy'), [user.registrationDate]);
    const formattedLastLogin = useMemo(() => 
      user.lastLogin ? format(new Date(user.lastLogin), 'dd MMM, yyyy') : null, [user.lastLogin]);

    return (
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <tr 
            ref={isLast ? lastUserElementRef : null}
            className="hover:bg-gray-50 cursor-pointer transition-colors duration-100 will-change-auto"
            onClick={(e) => handleUserRowClick(user, e)}
          >
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={(e) => onSelect(user.id, e.target.checked)}
                  className="rounded border-gray-300 mr-3"
                  onClick={(e) => e.stopPropagation()}
                />
                {columnVisibility.name && (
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
                )}
              </div>
            </td>
            {columnVisibility.email && (
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{user.email}</div>
              </td>
            )}
            {columnVisibility.phone && (
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{user.phone}</div>
              </td>
            )}
            {columnVisibility.registrationDate && (
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formattedRegistrationDate}
              </td>
            )}
            {columnVisibility.lastLogin && user.lastLogin && (
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formattedLastLogin}
              </td>
            )}
            {columnVisibility.status && (
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge 
                  className="capitalize text-xs border" 
                  style={statusBadgeStyle}
                >
                  {user.status}
                </Badge>
              </td>
            )}
            {columnVisibility.userGroup && (
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge 
                  className="capitalize text-xs border" 
                  style={userGroupBadgeStyle}
                >
                  {user.userGroup}
                </Badge>
              </td>
            )}
          </tr>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => onUserAction(user, 'open')}>
            <UserIcon className="mr-2 h-4 w-4" />
            Open User
          </ContextMenuItem>
          <ContextMenuItem 
            onClick={() => onUserAction(user, 'block')}
            disabled={user.status === 'blocked'}
          >
            <Ban className="mr-2 h-4 w-4" />
            {user.status === 'blocked' ? 'Already Blocked' : 'Block User'}
          </ContextMenuItem>
          <ContextMenuItem 
            onClick={() => onUserAction(user, 'delete')}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete User
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    );
  });

  return (
    <div className="h-full flex flex-col bg-white performance-container">
      {/* Top Filter Bar */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="pl-10"
            />
          </div>
          
          {/* Status Filter */}
          <Select value={filters.status || 'all'} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value === 'all' ? '' : value }))}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="z-[9999]">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="blocked">Suspended</SelectItem>
            </SelectContent>
          </Select>
          
          {/* Active Filter Chips */}
          {filters.status && (
            <div className="flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              <span>Status</span>
              <button 
                onClick={() => setFilters(prev => ({ ...prev, status: '' }))}
                className="ml-1 text-blue-600 hover:text-blue-800"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          
          {filters.userGroup && (
            <div className="flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              <span>Role</span>
              <button 
                onClick={() => setFilters(prev => ({ ...prev, userGroup: '' }))}
                className="ml-1 text-blue-600 hover:text-blue-800"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          
          {/* More Filters Button */}
          {!showMoreFilters && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowMoreFilters(true)}
              className="text-sm hover-optimized"
            >
              <Plus className="mr-1 h-3 w-3" />
              More filters
            </Button>
          )}
          
          {/* Columns Button with Column Toggle */}
          <div className="relative ml-auto">
            <Button 
              variant="outline" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setShowColumnToggle(!showColumnToggle);
              }}
              className="text-sm"
            >
              <Settings className="mr-1 h-3 w-3" />
              Columns
            </Button>
            
            {showColumnToggle && (
              <div 
                className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg p-2 min-w-48 z-[9999]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-sm font-medium mb-2 px-2">Toggle columns</div>
                {Object.entries(columnVisibility).map(([key, visible]) => (
                  <label key={key} className="flex items-center space-x-2 px-2 py-1 hover:bg-gray-50 rounded text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visible}
                      onChange={(e) => {
                        const newVisibility = { ...columnVisibility, [key]: e.target.checked };
                        saveColumnVisibility(newVisibility);
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="capitalize">{key === 'userGroup' ? 'Role' : key === 'lastLogin' ? 'Last Login' : key}</span>
                    {visible && <Check className="ml-auto h-3 w-3 text-green-600" />}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Expandable More Filters */}
        {showMoreFilters && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select value={filters.status || 'all'} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value === 'all' ? '' : value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="z-[9999]">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="blocked">Suspended</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filters.userGroup || 'all'} onValueChange={(value) => setFilters(prev => ({ ...prev, userGroup: value === 'all' ? '' : value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent className="z-[9999]">
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="agent">Manager</SelectItem>
                  <SelectItem value="user">Superadmin</SelectItem>
                  <SelectItem value="customer">Cashier</SelectItem>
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
                <PopoverContent className="w-auto p-0 z-[9999]" align="start">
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
            </div>
            
            <div className="flex items-center justify-end gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Reset
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowMoreFilters(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
      
      {/* User Table */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto users-table-container" ref={scrollRef}>
          <div className="bg-white">
            {users.length === 0 && !loading ? (
              <div className="p-8 text-center text-gray-500 animate-fade-in">
                No users found matching your criteria.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200 users-table">
                <thead className="bg-gray-50 sticky top-0 z-5">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <input
                        type="checkbox"
                        checked={selectedUsers.size === users.length && users.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers(new Set(users.map(u => u.id)));
                          } else {
                            setSelectedUsers(new Set());
                          }
                        }}
                        className="rounded border-gray-300 mr-2"
                      />
                      {columnVisibility.name && 'Name'}
                    </th>
                    {columnVisibility.email && <SortableHeader field="email">Email</SortableHeader>}
                    {columnVisibility.phone && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone Number
                      </th>
                    )}
                    {columnVisibility.registrationDate && <SortableHeader field="registrationDate">Registered Date</SortableHeader>}
                    {columnVisibility.lastLogin && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Login Date
                      </th>
                    )}
                    {columnVisibility.status && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    )}
                    {columnVisibility.userGroup && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200 virtual-list-container">
                  {users.map((user, index) => (
                    <UserRow 
                      key={user.id} 
                      user={user} 
                      isLast={index === users.length - 1}
                      isSelected={selectedUsers.has(user.id)}
                      onSelect={handleUserSelect}
                      onUserAction={optimizedHandleUserAction}
                    />
                  ))}
                </tbody>
              </table>
            )}
            
            {loading && users.length > 0 && (
              <div className="p-4 text-center text-gray-500 animate-pulse">
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            )}
            
            {!hasMore && users.length > 0 && (
              <div className="p-4 text-center text-gray-400 text-sm">
                You've reached the end of the list.
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Status Bar / Footer */}
      <div className="px-4 py-2 border-t border-gray-200 bg-white text-sm text-gray-600">
        {total} users in total
        {selectedUsers.size > 0 && (
          <span className="ml-4 text-blue-600">
            {selectedUsers.size} selected
          </span>
        )}
      </div>
    </div>
  );
}