import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Sparkles, Database, ArrowRight } from 'lucide-react';
import { Dialog, DialogContent, Button, toast } from '@/components/ui';
import { useUser } from '@/app/AuthProvider';
import { supabase } from '@/lib/supabase';
import { seedDemoData } from '@/lib/demo/seed';

/**
 * First-run experience. Shows once for a new user (preferences.onboarded !== true)
 * and offers to load demo data or start fresh. Writing the onboarded flag ensures
 * it never nags again.
 */
export function Onboarding() {
  const user = useUser();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase
      .from('profiles')
      .select('preferences')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        const onboarded =
          (data?.preferences as { onboarded?: boolean } | null)?.onboarded ===
          true;
        if (!onboarded) setOpen(true);
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function finish(withDemo: boolean) {
    if (!user) return;
    setBusy(true);
    try {
      if (withDemo) {
        await seedDemoData(user.id);
        await qc.invalidateQueries();
        toast.success('Welcome! Explore your sample NORTHSTAR.');
      } else {
        await supabase
          .from('profiles')
          .update({ preferences: { onboarded: true, demo_seeded: false } })
          .eq('id', user.id);
        toast.success("You're all set. Start adding your own data.");
      }
      setOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Setup failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-md text-center">
        <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <Sparkles className="size-7" />
        </div>
        <h2 className="font-display text-xl font-semibold">
          Welcome to NORTHSTAR
        </h2>
        <p className="mt-1 text-sm text-muted">
          Your personal operating system for tasks, academics, goals, finances,
          wellness, career, and more — with an AI assistant that understands it
          all.
        </p>
        <div className="mt-6 space-y-2">
          <Button
            className="w-full"
            disabled={busy}
            onClick={() => finish(true)}
          >
            <Database className="size-4" />
            {busy ? 'Setting up…' : 'Explore with demo data'}
          </Button>
          <Button
            variant="ghost"
            className="w-full"
            disabled={busy}
            onClick={() => finish(false)}
          >
            Start fresh with my own data <ArrowRight className="size-4" />
          </Button>
        </div>
        <p className="mt-4 text-xs text-subtle">
          You can load or clear demo data anytime in Settings.
        </p>
      </DialogContent>
    </Dialog>
  );
}
