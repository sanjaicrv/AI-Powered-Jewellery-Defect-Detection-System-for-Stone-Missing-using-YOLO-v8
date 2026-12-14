import {
  LayoutDashboard,
  Image,
  Video,
  Radio,
  History,
  FileText,
  Settings,
  LogOut,
} from 'lucide-react';
import { NavItem } from '../types/navigation';

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    badge: undefined,
  },
  {
    id: 'image-detection',
    label: 'Image Detection',
    path: '/image',
    icon: Image,
  },
  {
    id: 'video-detection',
    label: 'Video Detection',
    path: '/video',
    icon: Video,
  },
  {
    id: 'live-detection',
    label: 'Live Detection',
    path: '/live',
    icon: Radio,
    badge: 'Live',
  },
  {
    id: 'history',
    label: 'History',
    path: '/history',
    icon: History,
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/reports',
    icon: FileText,
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: Settings,
  },
];

export const LOGOUT_ITEM = {
  id: 'logout',
  label: 'Logout',
  path: '/login',
  icon: LogOut,
};
