"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Column<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (key: keyof T, direction: "asc" | "desc") => void;
  className?: string;
  striped?: boolean;
}

type SortState<T> = {
  key: keyof T | null;
  direction: "asc" | "desc";
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  onSort,
  className,
  striped = true,
}: DataTableProps<T>) {
  const [sortState, setSortState] = useState<SortState<T>>({
    key: null,
    direction: "asc",
  });

  const handleSort = (key: keyof T) => {
    if (!columns.find(col => col.key === key)?.sortable) return;

    let newDirection: "asc" | "desc" = "asc";
    
    if (sortState.key === key) {
      newDirection = sortState.direction === "asc" ? "desc" : "asc";
    }

    setSortState({ key, direction: newDirection });
    onSort?.(key, newDirection);
  };

  const getSortIcon = (key: keyof T) => {
    if (sortState.key !== key) {
      return <ArrowUpDown className="h-3 w-3 ml-1 text-muted" />;
    }
    
    return sortState.direction === "asc" ? (
      <ArrowUp className="h-3 w-3 ml-1 text-accent-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 ml-1 text-accent-primary" />
    );
  };

  return (
    <div className={cn("overflow-hidden rounded-md border border-border", className)}>
      <Table>
        <TableHeader>
          <TableRow className="bg-bg-surface hover:bg-bg-surface">
            {columns.map((column) => (
              <TableHead
                key={String(column.key)}
                className={cn(
                  "h-9 text-text-secondary font-medium",
                  column.sortable && "cursor-pointer select-none",
                  column.className
                )}
                onClick={() => column.sortable && handleSort(column.key)}
              >
                <div className="flex items-center">
                  {column.label}
                  {column.sortable && getSortIcon(column.key)}
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-text-secondary"
              >
                No results found.
              </TableCell>
            </TableRow>
          ) : (
            data.map((row, index) => (
              <TableRow
                key={index}
                className={cn(
                  "hover:bg-bg-subtle transition-colors",
                  striped && index % 2 === 1 && "bg-bg-subtle/50"
                )}
              >
                {columns.map((column) => (
                  <TableCell
                    key={String(column.key)}
                    className={cn("py-3 text-text-primary", column.className)}
                  >
                    {column.render
                      ? column.render(row[column.key], row)
                      : String(row[column.key] || "")}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}