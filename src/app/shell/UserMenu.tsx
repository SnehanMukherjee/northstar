import { useState } from 'react';
import { Link } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { LogOut, User as UserIcon, Settings } from 'lucide-react';
import { useUser } from '@/app/AuthProvider';
import { signOut } from '@/features/auth/api';

/** Avatar button with a sign-out action. */
export function UserMenu() {
  const user = useUser();
  const [busy, setBusy] = useState(false);
  const email = user?.email ?? '';
  const initial = email.charAt(0).toUpperCase() || '?';

  async function onSignOut() {
    setBusy(true);
    try {
      await signOut();
    } finally {
      setBusy(false);
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="flex size-9 items-center justify-center rounded-full bg-elevated text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Account menu"
      >
        {initial}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-56 rounded-md border border-border bg-elevated p-1 shadow-elevated"
        >
          <div className="flex items-center gap-2 px-2 py-2 text-sm">
            <UserIcon className="size-4 text-muted" />
            <span className="truncate text-muted">{email}</span>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item asChild>
            <Link
              to="/settings"
              className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-surface"
            >
              <Settings className="size-4" />
              Settings
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            disabled={busy}
            onSelect={(e) => {
              e.preventDefault();
              void onSignOut();
            }}
            className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-surface"
          >
            <LogOut className="size-4" />
            {busy ? 'Signing out…' : 'Sign out'}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
