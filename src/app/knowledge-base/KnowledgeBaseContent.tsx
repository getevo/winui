"use client";

import React, { useState, useMemo } from "react";
import { Search, Plus, Trash2, Edit, Book, Folder, FileText, Filter, SortAsc, SortDesc, MoreHorizontal, X, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

// Data models
interface Article {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  views: number;
}

interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  articleCount: number;
  createdAt: Date;
}

// Mock data
const mockCategories: Category[] = [
  {
    id: "1",
    name: "Getting Started",
    description: "Basic setup and installation guides",
    icon: "🚀",
    color: "#3B82F6",
    articleCount: 3,
    createdAt: new Date("2024-01-01")
  },
  {
    id: "2",
    name: "User Management",
    description: "User accounts, permissions, and roles",
    icon: "👥",
    color: "#10B981",
    articleCount: 3,
    createdAt: new Date("2024-01-05")
  },
  {
    id: "3",
    name: "File Management",
    description: "File operations, sharing, and storage",
    icon: "📁",
    color: "#F59E0B",
    articleCount: 3,
    createdAt: new Date("2024-01-10")
  },
  {
    id: "4",
    name: "Troubleshooting",
    description: "Common issues and solutions",
    icon: "🔧",
    color: "#EF4444",
    articleCount: 3,
    createdAt: new Date("2024-01-15")
  },
  {
    id: "5",
    name: "API Documentation",
    description: "Developer guides and API references",
    icon: "⚡",
    color: "#8B5CF6",
    articleCount: 3,
    createdAt: new Date("2024-01-20")
  }
];

const mockArticles: Article[] = [
  {
    id: "1",
    title: "First Time Setup Guide",
    content: "Complete guide to setting up your system for the first time. This comprehensive tutorial will walk you through every step of the initial configuration process.",
    categoryId: "1",
    author: "Admin",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    tags: ["setup", "beginner"],
    views: 234
  },
  {
    id: "2",
    title: "Installation Requirements",
    content: "System requirements and prerequisites before installation. Ensure your hardware meets the minimum specifications for optimal performance.",
    categoryId: "1",
    author: "Admin",
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-02"),
    tags: ["installation", "requirements"],
    views: 187
  },
  {
    id: "3",
    title: "Quick Start Guide",
    content: "Get up and running in 5 minutes with this quick start guide. Perfect for users who want to jump right in.",
    categoryId: "1",
    author: "Support Team",
    createdAt: new Date("2024-01-03"),
    updatedAt: new Date("2024-01-03"),
    tags: ["quickstart", "beginner"],
    views: 298
  },
  {
    id: "4",
    title: "Creating User Accounts",
    content: "Learn how to create and manage user accounts effectively. This guide covers user creation, role assignment, and permission management.",
    categoryId: "2",
    author: "John Doe",
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-10"),
    tags: ["users", "accounts"],
    views: 156
  },
  {
    id: "5",
    title: "User Permissions and Roles",
    content: "Understanding the permission system and how to assign appropriate roles to different users in your organization.",
    categoryId: "2",
    author: "Security Admin",
    createdAt: new Date("2024-01-06"),
    updatedAt: new Date("2024-01-11"),
    tags: ["permissions", "roles", "security"],
    views: 142
  },
  {
    id: "6",
    title: "Password Policies",
    content: "Setting up strong password policies to enhance security. Learn about password complexity requirements and expiration settings.",
    categoryId: "2",
    author: "Security Admin",
    createdAt: new Date("2024-01-07"),
    updatedAt: new Date("2024-01-12"),
    tags: ["password", "security", "policy"],
    views: 178
  },
  {
    id: "7",
    title: "File Sharing Best Practices",
    content: "Security guidelines for sharing files safely within your organization. Learn about access controls and sharing permissions.",
    categoryId: "3",
    author: "Jane Smith",
    createdAt: new Date("2024-01-08"),
    updatedAt: new Date("2024-01-12"),
    tags: ["sharing", "security"],
    views: 189
  },
  {
    id: "8",
    title: "File Organization Tips",
    content: "Best practices for organizing your files and folders efficiently. Create a structure that works for your team.",
    categoryId: "3",
    author: "Productivity Expert",
    createdAt: new Date("2024-01-09"),
    updatedAt: new Date("2024-01-13"),
    tags: ["organization", "productivity"],
    views: 203
  },
  {
    id: "9",
    title: "Version Control for Documents",
    content: "Managing document versions and tracking changes effectively. Avoid conflicts and maintain document integrity.",
    categoryId: "3",
    author: "Document Manager",
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-14"),
    tags: ["versioning", "documents"],
    views: 134
  },
  {
    id: "10",
    title: "System Won't Start",
    content: "Troubleshooting steps for system startup issues. Common causes and solutions for boot problems.",
    categoryId: "4",
    author: "Tech Support",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-18"),
    tags: ["startup", "troubleshooting"],
    views: 312
  },
  {
    id: "11",
    title: "Network Connectivity Issues",
    content: "Diagnosing and fixing network connection problems. Step-by-step troubleshooting for common network issues.",
    categoryId: "4",
    author: "Network Admin",
    createdAt: new Date("2024-01-16"),
    updatedAt: new Date("2024-01-19"),
    tags: ["network", "connectivity", "troubleshooting"],
    views: 245
  },
  {
    id: "12",
    title: "Performance Optimization",
    content: "Tips to improve system performance and responsiveness. Identify and resolve performance bottlenecks.",
    categoryId: "4",
    author: "Performance Specialist",
    createdAt: new Date("2024-01-17"),
    updatedAt: new Date("2024-01-20"),
    tags: ["performance", "optimization"],
    views: 167
  },
  {
    id: "13",
    title: "REST API Overview",
    content: "Introduction to our REST API endpoints and authentication methods. Get started with API integration.",
    categoryId: "5",
    author: "Dev Team",
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-22"),
    tags: ["api", "development"],
    views: 98
  },
  {
    id: "14",
    title: "API Authentication",
    content: "Understanding different authentication methods available in our API. Learn about tokens, OAuth, and API keys.",
    categoryId: "5",
    author: "Security Developer",
    createdAt: new Date("2024-01-21"),
    updatedAt: new Date("2024-01-23"),
    tags: ["api", "authentication", "security"],
    views: 123
  },
  {
    id: "15",
    title: "SDK Integration Guide",
    content: "How to integrate our SDK into your applications. Code examples and best practices for different programming languages.",
    categoryId: "5",
    author: "SDK Team",
    createdAt: new Date("2024-01-22"),
    updatedAt: new Date("2024-01-24"),
    tags: ["sdk", "integration", "development"],
    views: 87
  }
];

type SortOption = "name" | "date" | "views" | "author";
type SortDirection = "asc" | "desc";

export default function KnowledgeBaseContent() {
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [articles, setArticles] = useState<Article[]>(mockArticles);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddArticle, setShowAddArticle] = useState(false);
  const [showEditCategory, setShowEditCategory] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; categoryId: string } | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form states
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    icon: "📝",
    color: "#3B82F6"
  });

  const [newArticle, setNewArticle] = useState({
    title: "",
    content: "",
    categoryId: "",
    tags: ""
  });

  // WYSIWYG Editor state
  const [editorRef, setEditorRef] = useState<HTMLTextAreaElement | null>(null);

  // Format text in editor
  const formatText = (format: string) => {
    if (!editorRef) return;
    
    const start = editorRef.selectionStart;
    const end = editorRef.selectionEnd;
    const selectedText = editorRef.value.substring(start, end);
    
    let formattedText = selectedText;
    
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'underline':
        formattedText = `<u>${selectedText}</u>`;
        break;
      case 'h1':
        formattedText = `# ${selectedText}`;
        break;
      case 'h2':
        formattedText = `## ${selectedText}`;
        break;
      case 'bullet':
        formattedText = `- ${selectedText}`;
        break;
      case 'numbered':
        formattedText = `1. ${selectedText}`;
        break;
    }
    
    const newContent = 
      editorRef.value.substring(0, start) + 
      formattedText + 
      editorRef.value.substring(end);
    
    setNewArticle(prev => ({ ...prev, content: newContent }));
    
    // Set cursor position after formatted text
    setTimeout(() => {
      if (editorRef) {
        editorRef.focus();
        editorRef.setSelectionRange(start + formattedText.length, start + formattedText.length);
      }
    }, 0);
  };

  // Filter and sort articles
  const filteredArticles = useMemo(() => {
    let filtered = articles;

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(article => article.categoryId === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Sort articles
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case "name":
          aValue = a.title;
          bValue = b.title;
          break;
        case "date":
          aValue = a.updatedAt;
          bValue = b.updatedAt;
          break;
        case "views":
          aValue = a.views;
          bValue = b.views;
          break;
        case "author":
          aValue = a.author;
          bValue = b.author;
          break;
        default:
          return 0;
      }

      if (sortDirection === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [articles, selectedCategory, searchQuery, sortBy, sortDirection]);

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory);

  // Handle creating new category
  const handleCreateCategory = () => {
    if (!newCategory.name.trim()) return;

    const category: Category = {
      id: Date.now().toString(),
      name: newCategory.name,
      description: newCategory.description,
      icon: newCategory.icon,
      color: newCategory.color,
      articleCount: 0,
      createdAt: new Date()
    };

    setCategories(prev => [...prev, category]);
    setNewCategory({ name: "", description: "", icon: "📝", color: "#3B82F6" });
    setShowAddCategory(false);
  };

  // Handle creating new article
  const handleCreateArticle = () => {
    if (!newArticle.title.trim() || !newArticle.content.trim()) return;

    const article: Article = {
      id: Date.now().toString(),
      title: newArticle.title,
      content: newArticle.content,
      categoryId: newArticle.categoryId || categories[0]?.id || "",
      author: "Current User",
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: newArticle.tags.split(",").map(tag => tag.trim()).filter(Boolean),
      views: 0
    };

    setArticles(prev => [...prev, article]);
    
    // Update category article count
    if (article.categoryId) {
      setCategories(prev => prev.map(cat => 
        cat.id === article.categoryId 
          ? { ...cat, articleCount: cat.articleCount + 1 }
          : cat
      ));
    }

    setNewArticle({ title: "", content: "", categoryId: "", tags: "" });
    setShowAddArticle(false);
  };

  // Handle deleting category
  const handleDeleteCategory = (categoryId: string) => {
    setCategories(prev => prev.filter(cat => cat.id !== categoryId));
    setArticles(prev => prev.filter(article => article.categoryId !== categoryId));
    if (selectedCategory === categoryId) {
      setSelectedCategory(null);
    }
  };

  // Handle deleting article
  const handleDeleteArticle = (articleId: string) => {
    const article = articles.find(a => a.id === articleId);
    setArticles(prev => prev.filter(a => a.id !== articleId));
    
    // Update category article count
    if (article?.categoryId) {
      setCategories(prev => prev.map(cat => 
        cat.id === article.categoryId 
          ? { ...cat, articleCount: Math.max(0, cat.articleCount - 1) }
          : cat
      ));
    }
  };

  // Handle updating category
  const handleUpdateCategory = () => {
    if (!editingCategory || !editingCategory.name.trim()) return;

    setCategories(prev => prev.map(cat => 
      cat.id === editingCategory.id ? editingCategory : cat
    ));
    setEditingCategory(null);
    setShowEditCategory(false);
  };

  // Handle context menu actions
  const handleContextMenuAction = (action: 'open' | 'edit' | 'delete', categoryId: string) => {
    setContextMenu(null);
    
    switch (action) {
      case 'open':
        setSelectedCategory(categoryId);
        break;
      case 'edit':
        const category = categories.find(cat => cat.id === categoryId);
        if (category) {
          setEditingCategory(category);
          setShowEditCategory(true);
        }
        break;
      case 'delete':
        // Delete functionality disabled as requested
        break;
    }
  };

  // Close context menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    if (contextMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [contextMenu]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Sticky Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200">
        {/* Header */}
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Book className="w-6 h-6 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Knowledge Base</h1>
                <p className="text-sm text-gray-500">
                  {selectedCategoryData ? selectedCategoryData.name : "All Categories"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowAddCategory(true)}
              >
                <Plus className="w-4 h-4" />
                Category
              </Button>
              <Button 
                variant="outline"
                onClick={() => setShowAddArticle(true)}
              >
                <Plus className="w-4 h-4" />
                Article
              </Button>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="border-t border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
              <Input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sort by..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Sort by Name</SelectItem>
                  <SelectItem value="date">Sort by Date</SelectItem>
                  <SelectItem value="views">Sort by Views</SelectItem>
                  <SelectItem value="author">Sort by Author</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSortDirection(sortDirection === "asc" ? "desc" : "asc")}
              >
                {sortDirection === "asc" ? (
                  <SortAsc className="w-4 h-4" />
                ) : (
                  <SortDesc className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Categories */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Categories</h2>
              <span className="text-sm text-gray-500">{categories.length}</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                  selectedCategory === null
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Folder className="w-4 h-4 text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">All Categories</div>
                  <div className="text-xs text-gray-500">{articles.length} articles</div>
                </div>
              </button>

              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setContextMenu({
                      x: e.clientX,
                      y: e.clientY,
                      categoryId: category.id
                    });
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left group ${
                    selectedCategory === category.id
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm"
                    style={{ backgroundColor: category.color }}
                  >
                    {category.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{category.name}</div>
                    <div className="text-xs text-gray-500">{category.articleCount} articles</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content - Articles */}
        <div className="flex-1 flex flex-col">
          {/* Articles List - Scrollable */}
          <div className="flex-1 overflow-y-auto p-6">
            {filteredArticles.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
                <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredArticles.map((article) => {
                  const category = categories.find(cat => cat.id === article.categoryId);
                  return (
                    <div
                      key={article.id}
                      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow group"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                              {article.title}
                            </h3>
                            {category && (
                              <span
                                className="px-2 py-1 text-xs rounded-full text-white"
                                style={{ backgroundColor: category.color }}
                              >
                                {category.name}
                              </span>
                            )}
                          </div>
                          
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {article.content}
                          </p>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>By {article.author}</span>
                            <span>•</span>
                            <span>{article.views} views</span>
                            <span>•</span>
                            <span>Updated {article.updatedAt.toLocaleDateString()}</span>
                          </div>
                          
                          {article.tags.length > 0 && (
                            <div className="flex items-center gap-2 mt-3">
                              {article.tags.map((tag) => (
                                <Badge key={tag} variant="secondary">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDeleteArticle(article.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-32"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => handleContextMenuAction('open', contextMenu.categoryId)}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Folder className="w-4 h-4" />
            Open
          </button>
          <button
            onClick={() => handleContextMenuAction('edit', contextMenu.categoryId)}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={() => handleContextMenuAction('delete', contextMenu.categoryId)}
            className="w-full text-left px-3 py-2 text-sm text-gray-400 cursor-not-allowed flex items-center gap-2"
            disabled
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      )}

      {/* Add Category Modal */}
      {showAddCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Add New Category</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowAddCategory(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category-name">Category Name *</Label>
                <Input
                  id="category-name"
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter category name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="category-description">Description</Label>
                <textarea
                  id="category-description"
                  value={newCategory.description}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter category description"
                  rows={3}
                  className="flex min-h-[80px] w-full rounded border bg-white px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category-icon">Icon (Emoji)</Label>
                  <Input
                    id="category-icon"
                    type="text"
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory(prev => ({ ...prev, icon: e.target.value }))}
                    placeholder="📝"
                    className="text-center"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category-color">Color</Label>
                  <Input
                    id="category-color"
                    type="color"
                    value={newCategory.color}
                    onChange={(e) => setNewCategory(prev => ({ ...prev, color: e.target.value }))}
                    className="h-10"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={() => setShowAddCategory(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateCategory}>
                Create Category
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Article Modal */}
      {showAddArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Add New Article</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowAddArticle(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="article-title">Article Title *</Label>
                <Input
                  id="article-title"
                  type="text"
                  value={newArticle.title}
                  onChange={(e) => setNewArticle(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter article title"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="article-category">Category</Label>
                <Select 
                  value={newArticle.categoryId} 
                  onValueChange={(value) => setNewArticle(prev => ({ ...prev, categoryId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.icon} {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="article-content">Content *</Label>
                <div className="border border-input rounded-md">
                  <div className="border-b border-input bg-gray-50 px-3 py-2 flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      type="button"
                      onClick={() => formatText('bold')}
                      title="Bold"
                    >
                      <strong>B</strong>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      type="button"
                      onClick={() => formatText('italic')}
                      title="Italic"
                    >
                      <em>I</em>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      type="button"
                      onClick={() => formatText('underline')}
                      title="Underline"
                    >
                      <span className="underline">U</span>
                    </Button>
                    <div className="w-px h-4 bg-gray-300 mx-1" />
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      type="button"
                      onClick={() => formatText('h1')}
                      title="Heading 1"
                    >
                      H1
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      type="button"
                      onClick={() => formatText('h2')}
                      title="Heading 2"
                    >
                      H2
                    </Button>
                    <div className="w-px h-4 bg-gray-300 mx-1" />
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      type="button"
                      onClick={() => formatText('bullet')}
                      title="Bullet List"
                    >
                      • List
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      type="button"
                      onClick={() => formatText('numbered')}
                      title="Numbered List"
                    >
                      1. List
                    </Button>
                  </div>
                  <textarea
                    ref={setEditorRef}
                    id="article-content"
                    value={newArticle.content}
                    onChange={(e) => setNewArticle(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Enter article content using Markdown formatting..."
                    rows={8}
                    className="w-full px-3 py-2 text-sm resize-none border-0 focus:outline-none focus:ring-0 font-mono"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="article-tags">Tags (comma-separated)</Label>
                <Input
                  id="article-tags"
                  type="text"
                  value={newArticle.tags}
                  onChange={(e) => setNewArticle(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="tag1, tag2, tag3"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={() => setShowAddArticle(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateArticle}>
                Create Article
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {showEditCategory && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Edit Category</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowEditCategory(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-category-name">Category Name *</Label>
                <Input
                  id="edit-category-name"
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory(prev => prev ? { ...prev, name: e.target.value } : null)}
                  placeholder="Enter category name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-category-description">Description</Label>
                <textarea
                  id="edit-category-description"
                  value={editingCategory.description}
                  onChange={(e) => setEditingCategory(prev => prev ? { ...prev, description: e.target.value } : null)}
                  placeholder="Enter category description"
                  rows={3}
                  className="flex min-h-[80px] w-full rounded border bg-white px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-category-icon">Icon (Emoji)</Label>
                  <Input
                    id="edit-category-icon"
                    type="text"
                    value={editingCategory.icon}
                    onChange={(e) => setEditingCategory(prev => prev ? { ...prev, icon: e.target.value } : null)}
                    placeholder="📝"
                    className="text-center"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-category-color">Color</Label>
                  <Input
                    id="edit-category-color"
                    type="color"
                    value={editingCategory.color}
                    onChange={(e) => setEditingCategory(prev => prev ? { ...prev, color: e.target.value } : null)}
                    className="h-10"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={() => setShowEditCategory(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdateCategory}>
                Update Category
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}