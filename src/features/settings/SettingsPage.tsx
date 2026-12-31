import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Database,
  Download,
  Trash2,
  Sparkles,
  AlertTriangle,
  LogOut,
} from 'lucide-react';
import { PageScaffold } from '@/components/PageScaffold';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  toast,
} from '@/components/ui';
import { useUser } from '@/app/AuthProvider';
import { seedDemoData, clearAllData } from '@/lib/demo/seed';
import { exportAllData } from './export';
import { signOut } from '@/features/auth/api';
import { supabase } from '@/lib/supabase';

export default function SettingsPage() {
  const user = useUser();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function loadDemo() {
    if (!user) return;
    setBusy('seed');
    try {
      await seedDemoData(user.id);
      await qc.invalidateQueries();
      toast.success('Demo data loaded — explore away!');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load demo data');
    } finally {
      setBusy(null);
    }
  }

  async function clearData() {
    if (!user) return;
    setBusy('clear');
    try {
      await clearAllData(user.id);
      await qc.invalidateQueries();
      toast.success('All data cleared — fresh start.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to clear data');
    } finally {
      setBusy(null);
    }
  }

  async function exportData() {
    setBusy('export');
    try {
      await exportAllData();
      toast.success('Export downloaded');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Export failed');
    } finally {
      setBusy(null);
    }
  }

  return (
    <PageScaffold title="Settings" description="Manage your data and account.">
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Account */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" onClick={() => signOut()}>
              <LogOut className="size-4" /> Sign out
            </Button>
          </CardContent>
        </Card>

        {/* Demo data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-accent" /> Demo data
            </CardTitle>
            <CardDescription>
              Populate NORTHSTAR with realistic sample data to explore, then
              clear it when you're ready to use your own.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button onClick={loadDemo} disabled={busy !== null}>
              <Database className="size-4" />
              {busy === 'seed' ? 'Loading…' : 'Load demo data'}
            </Button>
            <Button
              variant="secondary"
              onClick={clearData}
              disabled={busy !== null}
            >
              {busy === 'clear' ? 'Clearing…' : 'Clear all data'}
            </Button>
          </CardContent>
        </Card>

        {/* Export */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Download className="size-4" /> Export your data
            </CardTitle>
            <CardDescription>
              Download everything in NORTHSTAR as a single JSON file.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="secondary"
              onClick={exportData}
              disabled={busy !== null}
            >
              {busy === 'export' ? 'Preparing…' : 'Export JSON'}
            </Button>
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="border-danger/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-danger">
              <AlertTriangle className="size-4" /> Danger zone
            </CardTitle>
            <CardDescription>
              Permanently delete your account and every piece of data. This
              cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="size-4" /> Delete account
            </Button>
          </CardContent>
        </Card>
      </div>

      <DeleteAccountDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        email={user?.email ?? ''}
      />
    </PageScaffold>
  );
}

function DeleteAccountDialog({
  open,
  onOpenChange,
  email,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  email: string;
}) {
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  async function doDelete() {
    setBusy(true);
    try {
      const { error } = await supabase.functions.invoke('delete-account', {
        body: {},
      });
      if (error) throw error;
      toast.success('Account deleted');
      await signOut();
    } catch (e) {
      toast.error(
        e instanceof Error
          ? `Delete failed: ${e.message}`
          : 'Delete failed — ensure the delete-account function is deployed.'
      );
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-danger">Delete account</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted">
            This permanently deletes your account and all data. Type your email
            <span className="font-medium text-foreground"> {email} </span>
            to confirm.
          </p>
          <Input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={email}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={confirm !== email || busy}
              onClick={doDelete}
            >
              {busy ? 'Deleting…' : 'Delete forever'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
