import { MessageCircle, Users, File, Settings, User, FileText, Image, Music, Download } from "lucide-react";

export interface SearchItem {
  id: string;
  title: string;
  subtitle?: string;
  type: 'chat' | 'user' | 'file' | 'setting';
  icon: React.ComponentType<{ className?: string }>;
  path?: string;
  lastActivity?: string;
}

export const searchData: SearchItem[] = [
  // Chats
  {
    id: 'chat-1',
    title: 'Hello World Project',
    subtitle: 'Development team chat',
    type: 'chat',
    icon: MessageCircle,
    lastActivity: '2 minutes ago'
  },
  {
    id: 'chat-2',
    title: 'Hello Support',
    subtitle: 'Customer support channel',
    type: 'chat',
    icon: MessageCircle,
    lastActivity: '15 minutes ago'
  },
  {
    id: 'chat-3',
    title: 'Evolution Discussion',
    subtitle: 'Product evolution planning',
    type: 'chat',
    icon: MessageCircle,
    lastActivity: '1 hour ago'
  },
  {
    id: 'chat-4',
    title: 'Evo Team Updates',
    subtitle: 'Daily team updates',
    type: 'chat',
    icon: MessageCircle,
    lastActivity: '3 hours ago'
  },

  // Users
  {
    id: 'user-1',
    title: 'Hello Johnson',
    subtitle: 'Software Engineer',
    type: 'user',
    icon: User,
    lastActivity: 'Online'
  },
  {
    id: 'user-2',
    title: 'Evo Martinez',
    subtitle: 'Product Manager',
    type: 'user',
    icon: User,
    lastActivity: 'Away'
  },
  {
    id: 'user-3',
    title: 'User Support Team',
    subtitle: 'Support specialists',
    type: 'user',
    icon: Users,
    lastActivity: 'Online'
  },
  {
    id: 'user-4',
    title: 'Evolution Smith',
    subtitle: 'UX Designer',
    type: 'user',
    icon: User,
    lastActivity: '5 minutes ago'
  },
  {
    id: 'user-5',
    title: 'Hello Admin',
    subtitle: 'System Administrator',
    type: 'user',
    icon: User,
    lastActivity: 'Online'
  },

  // Files
  {
    id: 'file-1',
    title: 'hello-world.js',
    subtitle: 'JavaScript file • 2.5 KB',
    type: 'file',
    icon: FileText,
    path: '/projects/hello-world.js'
  },
  {
    id: 'file-2',
    title: 'Evolution Roadmap.pdf',
    subtitle: 'PDF document • 1.2 MB',
    type: 'file',
    icon: File,
    path: '/documents/Evolution Roadmap.pdf'
  },
  {
    id: 'file-3',
    title: 'user-guide.md',
    subtitle: 'Markdown file • 15 KB',
    type: 'file',
    icon: FileText,
    path: '/docs/user-guide.md'
  },
  {
    id: 'file-4',
    title: 'hello-banner.png',
    subtitle: 'Image file • 850 KB',
    type: 'file',
    icon: Image,
    path: '/assets/hello-banner.png'
  },
  {
    id: 'file-5',
    title: 'evo-theme.css',
    subtitle: 'CSS file • 45 KB',
    type: 'file',
    icon: FileText,
    path: '/styles/evo-theme.css'
  },
  {
    id: 'file-6',
    title: 'user-data.json',
    subtitle: 'JSON file • 120 KB',
    type: 'file',
    icon: FileText,
    path: '/data/user-data.json'
  },

  // Settings
  {
    id: 'setting-1',
    title: 'Hello Notifications',
    subtitle: 'Configure greeting notifications',
    type: 'setting',
    icon: Settings,
    path: '/settings/notifications'
  },
  {
    id: 'setting-2',
    title: 'Evolution Settings',
    subtitle: 'Product evolution preferences',
    type: 'setting',
    icon: Settings,
    path: '/settings/evolution'
  },
  {
    id: 'setting-3',
    title: 'User Management',
    subtitle: 'Manage user accounts and permissions',
    type: 'setting',
    icon: Settings,
    path: '/settings/users'
  },
  {
    id: 'setting-4',
    title: 'User Interface',
    subtitle: 'Customize UI appearance',
    type: 'setting',
    icon: Settings,
    path: '/settings/interface'
  },
  {
    id: 'setting-5',
    title: 'Hello World Config',
    subtitle: 'Development environment settings',
    type: 'setting',
    icon: Settings,
    path: '/settings/development'
  },
  {
    id: 'setting-6',
    title: 'Evo Security',
    subtitle: 'Security and privacy settings',
    type: 'setting',
    icon: Settings,
    path: '/settings/security'
  }
];

export function searchItems(query: string): SearchItem[] {
  if (!query.trim()) return [];
  
  const lowerQuery = query.toLowerCase();
  return searchData.filter(item => 
    item.title.toLowerCase().includes(lowerQuery) ||
    item.subtitle?.toLowerCase().includes(lowerQuery)
  );
}