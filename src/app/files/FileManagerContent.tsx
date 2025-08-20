"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadModal } from "@/components/ui/UploadModal";
import { DataTable, Column } from "@/components/ui/DataTable";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Plus,
  Upload,
  Download,
  Copy,
  Scissors,
  Trash2,
  MoreHorizontal,
  Search,
  Grid3X3,
  List,
  Settings,
  Folder,
  FileText,
  Image,
  Music,
  Film,
  Archive,
} from "lucide-react";
import { format } from "date-fns";

interface FileItem extends Record<string, unknown> {
  id: string;
  name: string;
  type: "folder" | "file";
  size?: number;
  modified: Date;
  created: Date;
  icon: React.ComponentType<{ className?: string }>;
}

const mockFiles: FileItem[] = [
  {
    id: "1",
    name: "Recycling Bin",
    type: "folder",
    modified: new Date("2025-02-05 19:32"),
    created: new Date("2025-02-04 20:37"),
    icon: Trash2,
  },
  {
    id: "2", 
    name: "Descargas",
    type: "folder",
    modified: new Date("2025-02-06 15:11"),
    created: new Date("2025-02-05 21:53"),
    icon: Folder,
  },
  {
    id: "3",
    name: "Documentos",
    type: "folder", 
    modified: new Date("2025-02-05 10:01"),
    created: new Date("2025-02-05 09:58"),
    icon: Folder,
  },
  {
    id: "4",
    name: "Music",
    type: "folder",
    modified: new Date("2025-02-04 20:43"),
    created: new Date("2025-02-04 20:43"),
    icon: Music,
  },
  {
    id: "5",
    name: "Online Document",
    type: "folder",
    modified: new Date("2025-02-04 22:37"),
    created: new Date("2025-02-04 22:36"),
    icon: FileText,
  },
  {
    id: "6",
    name: "Photos",
    type: "folder",
    modified: new Date("2025-02-05 21:41"),
    created: new Date("2025-02-04 20:43"),
    icon: Image,
  },
  {
    id: "7",
    name: "Videos",
    type: "folder",
    modified: new Date("2025-02-05 19:32"),
    created: new Date("2025-02-04 20:46"),
    icon: Film,
  },
];

interface FolderNode {
  name: string;
  expanded: boolean;
  children: string[];
}

export default function FileManagerContent() {
  const [currentPath, setCurrentPath] = useState("Personal Folder");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [folderStates, setFolderStates] = useState<FolderNode[]>([
    { name: "Personal Folder", expanded: true, children: [
      "Recycling Bin", "Descargas", "Documentos", "Music", "Online Document", "Photos", "Videos"
    ]},
    { name: "Shared Folder", expanded: true, children: ["docker"] },
    { name: "User Folder", expanded: false, children: ["Jodansi90"] },
  ]);

  const toggleFolder = (folderName: string) => {
    setFolderStates(prev => 
      prev.map(folder => 
        folder.name === folderName 
          ? { ...folder, expanded: !folder.expanded }
          : folder
      )
    );
  };

  const columns: Column<FileItem>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (value, item) => (
        <div className="flex items-center gap-3">
          <item.icon className="w-4 h-4 text-blue-600" />
          <span>{String(value)}</span>
        </div>
      ),
    },
    {
      key: "size",
      label: "Size",
      sortable: true,
      render: (value) => value ? `${(Number(value) / 1024).toFixed(0)} KB` : "—",
    },
    {
      key: "type",
      label: "Type",
      sortable: true,
      render: (value) => value === "folder" ? "Folder" : "File",
    },
    {
      key: "modified",
      label: "Modification date",
      sortable: true,
      render: (value) => format(new Date(String(value)), "yyyy-MM-dd HH:mm"),
    },
    {
      key: "created",
      label: "Creation date", 
      sortable: true,
      render: (value) => format(new Date(String(value)), "yyyy-MM-dd HH:mm"),
    },
  ];

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 p-3">
        {folderStates.map((folder) => (
          <div key={folder.name} className="mb-1">
            <div 
              className="flex items-center gap-2 py-2 px-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded cursor-pointer"
              onClick={() => toggleFolder(folder.name)}
            >
              {folder.expanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              <Folder className="w-4 h-4 text-blue-600" />
              <span className="text-sm">{folder.name}</span>
            </div>
            {folder.expanded && (
              <div className="ml-6 space-y-0.5">
                {folder.children.map((child) => (
                  <div
                    key={child}
                    className={cn(
                      "flex items-center gap-2 px-2 py-1.5 text-sm rounded cursor-pointer transition-colors",
                      child === "Recycling Bin" 
                        ? "bg-blue-100 text-blue-700" 
                        : "text-gray-600 hover:bg-gray-100"
                    )}
                    onClick={() => setCurrentPath(child)}
                  >
                    <Folder className="w-3.5 h-3.5" />
                    <span className="text-xs">{child}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Navigation Bar */}
        <div className="flex items-center gap-2 p-4 border-b border-gray-200">
          <Button variant="ghost" size="sm">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <RefreshCw className="w-4 h-4" />
          </Button>
          
          <div className="flex-1 mx-4">
            <div className="text-sm text-gray-600">{currentPath}</div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New Folder
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsUploadModalOpen(true)}
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" size="sm">
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>
            <Button variant="outline" size="sm">
              <Scissors className="w-4 h-4 mr-2" />
              Cut
            </Button>
            <Button variant="outline" size="sm">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
            <Button variant="outline" size="sm">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* File List */}
        <div className="flex-1 p-4">
          {viewMode === "list" ? (
            <DataTable<FileItem>
              columns={columns}
              data={mockFiles}
              className="bg-white"
            />
          ) : (
            <div className="grid grid-cols-6 gap-4">
              {mockFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <file.icon className="w-12 h-12 text-blue-600 mb-2" />
                  <span className="text-sm text-center truncate w-full">
                    {file.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="px-4 py-2 border-t border-gray-200 text-sm text-gray-600">
          {mockFiles.length} items in total
        </div>
      </div>

      {/* Upload Modal */}
      <UploadModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
        onUpload={(files) => {
          console.log("Uploaded files:", files);
        }}
      />
    </div>
  );
}