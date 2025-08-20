"use client";

import { useState, useMemo } from "react";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Filters } from "@/components/ui/Filters";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { useDebounce } from "@/hooks/useDebounce";

interface User extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  registrationDate: Date;
  status: "active" | "inactive" | "pending";
  avatar?: string;
}

// Mock user data
const mockUsers: User[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john.doe@example.com",
    registrationDate: new Date("2024-01-15"),
    status: "active",
  },
  {
    id: "2", 
    name: "Jane Smith",
    email: "jane.smith@example.com",
    registrationDate: new Date("2024-02-20"),
    status: "active",
  },
  {
    id: "3",
    name: "Mike Johnson",
    email: "mike.johnson@example.com", 
    registrationDate: new Date("2024-03-10"),
    status: "inactive",
  },
  {
    id: "4",
    name: "Sarah Wilson",
    email: "sarah.wilson@example.com",
    registrationDate: new Date("2024-03-25"),
    status: "pending",
  },
  {
    id: "5",
    name: "David Brown",
    email: "david.brown@example.com",
    registrationDate: new Date("2024-04-05"),
    status: "active",
  },
  {
    id: "6",
    name: "Lisa Davis",
    email: "lisa.davis@example.com",
    registrationDate: new Date("2024-04-15"),
    status: "active",
  },
];

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [sortKey, setSortKey] = useState<keyof User | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Debounce search term to avoid too many filter operations
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const statusOptions = [
    { value: "", label: "All Statuses" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "pending", label: "Pending" },
  ];

  const getStatusBadgeVariant = (status: string): "default" | "secondary" | "outline" => {
    switch (status) {
      case "active":
        return "default";
      case "inactive":
        return "secondary";
      case "pending":
        return "outline";
      default:
        return "default";
    }
  };

  const columns: Column<User>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (value, user) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.avatar} />
            <AvatarFallback className="text-xs">
              {user.name.split(" ").map(n => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">{String(value)}</span>
        </div>
      ),
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
      render: (value) => (
        <span className="text-text-secondary">{String(value)}</span>
      ),
    },
    {
      key: "registrationDate",
      label: "Registration Date",
      sortable: true,
      render: (value) => format(new Date(String(value)), "MMM dd, yyyy"),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (value) => (
        <Badge variant={getStatusBadgeVariant(String(value))} className="capitalize">
          {String(value)}
        </Badge>
      ),
    },
  ];

  // Filter and sort data
  const filteredAndSortedUsers = useMemo(() => {
    let filtered = mockUsers.filter(user => {
      // Search filter
      const matchesSearch = !debouncedSearchTerm || 
        user.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase());

      // Status filter
      const matchesStatus = !statusFilter || user.status === statusFilter;

      // Date range filter
      const matchesDateRange = !dateRange?.from || !dateRange?.to || 
        (user.registrationDate >= dateRange.from && user.registrationDate <= dateRange.to);

      return matchesSearch && matchesStatus && matchesDateRange;
    });

    // Apply sorting
    if (sortKey) {
      filtered = [...filtered].sort((a, b) => {
        const aValue = a[sortKey];
        const bValue = b[sortKey];
        
        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return 1;
        if (bValue == null) return -1;
        
        let comparison = 0;
        if (aValue < bValue) comparison = -1;
        if (aValue > bValue) comparison = 1;
        
        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return filtered;
  }, [debouncedSearchTerm, statusFilter, dateRange, sortKey, sortDirection]);

  const handleSort = (key: keyof User, direction: "asc" | "desc") => {
    setSortKey(key);
    setSortDirection(direction);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setDateRange(undefined);
    setSortKey(null);
    setSortDirection("asc");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Users</h1>
        <p className="text-text-secondary">
          Manage and view all registered users
        </p>
      </div>

      {/* Filters */}
      <Filters
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by name or email..."
        
        selectValue={statusFilter}
        onSelectChange={setStatusFilter}
        selectOptions={statusOptions}
        selectPlaceholder="Filter by status"
        
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        
        onClearFilters={handleClearFilters}
      />

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">
          Showing {filteredAndSortedUsers.length} of {mockUsers.length} users
        </p>
      </div>

      {/* Users Table */}
      <DataTable<User>
        columns={columns}
        data={filteredAndSortedUsers}
        onSort={handleSort}
        className="bg-bg-surface"
      />
    </div>
  );
}