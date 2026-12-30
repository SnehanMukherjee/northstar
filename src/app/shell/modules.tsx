import {
  LayoutDashboard,
  CalendarDays,
  GraduationCap,
  Target,
  Wallet,
  HeartPulse,
  Briefcase,
  NotebookPen,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import type { NavItem } from './registries';

/**
 * Central list of the 10 modules. During Phase 0 these are placeholder pages.
 * The nav registry is seeded from this list; features can register additional
 * nav/command/quick-add entries as they are built.
 */
export const MODULES: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
    primaryMobile: true,
  },
  {
    id: 'planner',
    label: 'Planner',
    path: '/planner',
    icon: CalendarDays,
    primaryMobile: true,
    colorToken: 'module-planner',
  },
  {
    id: 'academics',
    label: 'Academics',
    path: '/academics',
    icon: GraduationCap,
    primaryMobile: true,
    colorToken: 'module-academics',
  },
  {
    id: 'goals',
    label: 'Goals & Habits',
    path: '/goals',
    icon: Target,
    primaryMobile: true,
    colorToken: 'module-goals',
  },
  {
    id: 'finances',
    label: 'Finances',
    path: '/finances',
    icon: Wallet,
    colorToken: 'module-finances',
  },
  {
    id: 'wellness',
    label: 'Wellness',
    path: '/wellness',
    icon: HeartPulse,
    colorToken: 'module-wellness',
  },
  {
    id: 'career',
    label: 'Career',
    path: '/career',
    icon: Briefcase,
    colorToken: 'module-career',
  },
  {
    id: 'journal',
    label: 'Journal',
    path: '/journal',
    icon: NotebookPen,
    colorToken: 'module-journal',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    path: '/analytics',
    icon: BarChart3,
  },
  {
    id: 'ai',
    label: 'Northstar AI',
    path: '/ai',
    icon: Sparkles,
  },
];
