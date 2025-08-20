"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Search, X } from "lucide-react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";

interface FilterOption {
  value: string;
  label: string;
}

interface FiltersProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  
  selectValue?: string;
  onSelectChange?: (value: string) => void;
  selectOptions?: FilterOption[];
  selectPlaceholder?: string;
  
  dateRange?: DateRange;
  onDateRangeChange?: (range: DateRange | undefined) => void;
  
  onClearFilters?: () => void;
  className?: string;
}

export function Filters({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  
  selectValue,
  onSelectChange,
  selectOptions = [],
  selectPlaceholder = "Select option",
  
  dateRange,
  onDateRangeChange,
  
  onClearFilters,
  className,
}: FiltersProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const hasActiveFilters = searchValue || selectValue || dateRange?.from || dateRange?.to;

  return (
    <div className={cn("flex items-center gap-4 p-4 bg-bg-surface border border-border rounded-lg", className)}>
      {/* Search Input */}
      {onSearchChange && (
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary h-4 w-4" />
          <Input
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
      )}

      {/* Select Dropdown */}
      {selectOptions.length > 0 && onSelectChange && (
        <Select value={selectValue} onValueChange={onSelectChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder={selectPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            {selectOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Date Range Picker */}
      {onDateRangeChange && (
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-64 justify-start text-left font-normal",
                !dateRange && "text-text-secondary"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, "LLL dd, y")} -{" "}
                    {format(dateRange.to, "LLL dd, y")}
                  </>
                ) : (
                  format(dateRange.from, "LLL dd, y")
                )
              ) : (
                <span>Pick a date range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={onDateRangeChange}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      )}

      {/* Clear Filters */}
      {hasActiveFilters && onClearFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={onClearFilters}
          className="gap-2"
        >
          <X className="h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  );
}