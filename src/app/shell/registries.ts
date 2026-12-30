import type { LucideIcon } from 'lucide-react';

/**
 * The shell is intentionally "dumb": it renders whatever features register here.
 * Adding a new module later means adding entries to these registries, not editing
 * the sidebar / bottom nav / command palette by hand. This is the mechanism that
 * makes future features easy to add (requirement: modular, extensible).
 */

export type ModuleId =
  | 'dashboard'
  | 'planner'
  | 'academics'
  | 'goals'
  | 'finances'
  | 'wellness'
  | 'career'
  | 'journal'
  | 'analytics'
  | 'ai';

export interface NavItem {
  id: ModuleId;
  label: string;
  path: string;
  icon: LucideIcon;
  /** Show in the mobile bottom tab bar (space is limited to ~5). */
  primaryMobile?: boolean;
  /** Module signature color token, e.g. 'module-planner'. */
  colorToken?: string;
}

/**
 * A quick-add entry: a creatable item type contributed by a feature.
 * `form` is loaded lazily so a feature's form code isn't in the shell bundle.
 */
export interface QuickAddEntry {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Lazy import of the form component. */
  load: () => Promise<{ default: React.ComponentType<{ onDone: () => void }> }>;
}

/** A command-palette command (navigation or action). */
export interface CommandEntry {
  id: string;
  label: string;
  icon?: LucideIcon;
  group?: string;
  run: (ctx: CommandContext) => void;
  keywords?: string[];
}

export interface CommandContext {
  navigate: (path: string) => void;
  close: () => void;
}

// Registries are simple arrays features append to at module load time.
export const navRegistry: NavItem[] = [];
export const quickAddRegistry: QuickAddEntry[] = [];
export const commandRegistry: CommandEntry[] = [];

export function registerNav(...items: NavItem[]) {
  navRegistry.push(...items);
}
export function registerQuickAdd(...items: QuickAddEntry[]) {
  quickAddRegistry.push(...items);
}
export function registerCommands(...items: CommandEntry[]) {
  commandRegistry.push(...items);
}
