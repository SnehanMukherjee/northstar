import { useMemo, useState } from 'react';
import { Plus, NotebookPen, Search, Trash2 } from 'lucide-react';
import { PageScaffold } from '@/components/PageScaffold';
import {
  Button,
  Card,
  CardContent,
  Skeleton,
  EmptyState,
  Badge,
  Input,
  Field,
  Textarea,
  Select,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { format, parseISO } from 'date-fns';
import { todayISO } from '@/lib/dates';
import { useEntries, useCreateEntry, useDeleteEntry } from './hooks';
import type { JournalEntry } from './api';

const moodEmoji = ['😔', '😕', '😐', '🙂', '😄'];

export default function JournalPage() {
  const { data: entries, isLoading } = useEntries();
  const createEntry = useCreateEntry();
  const deleteEntry = useDeleteEntry();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries ?? [];
    return (entries ?? []).filter(
      (e) =>
        (e.title ?? '').toLowerCase().includes(q) ||
        (e.content ?? '').toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [entries, query]);

  return (
    <PageScaffold
      title="Journal"
      description="Daily reflections, searchable."
      actions={
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" /> New entry
        </Button>
      }
    >
      <div className="space-y-5">
        {(entries?.length ?? 0) > 0 ? (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search entries…"
              className="pl-9"
            />
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : (entries?.length ?? 0) === 0 ? (
          <EmptyState
            icon={NotebookPen}
            title="Your journal is empty"
            description="Write your first reflection, or load demo data from Settings."
            action={
              <Button onClick={() => setOpen(true)}>Write an entry</Button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matches"
            description="Try a different search."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((e) => (
              <EntryCard
                key={e.id}
                entry={e}
                onDelete={() => deleteEntry.mutate(e.id)}
              />
            ))}
          </div>
        )}
      </div>

      <EntryDialog
        open={open}
        onOpenChange={setOpen}
        onSubmit={(v) => createEntry.mutate(v)}
      />
    </PageScaffold>
  );
}

function EntryCard({
  entry,
  onDelete,
}: {
  entry: JournalEntry;
  onDelete: () => void;
}) {
  return (
    <Card className="group">
      <CardContent className="py-4">
        <div className="mb-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {entry.mood ? (
              <span className="text-lg">{moodEmoji[entry.mood - 1]}</span>
            ) : null}
            <h3 className="font-medium">
              {entry.title ||
                format(parseISO(entry.entry_date), 'EEEE, MMMM d')}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-subtle">
              {format(parseISO(entry.entry_date), 'MMM d')}
            </span>
            <button
              onClick={onDelete}
              className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
              aria-label="Delete entry"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
        {entry.content ? (
          <p className="whitespace-pre-wrap text-sm text-muted">
            {entry.content}
          </p>
        ) : null}
        {entry.tags.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {entry.tags.map((t) => (
              <Badge key={t} variant="neutral">
                #{t}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function EntryDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: {
    title: string;
    content: string;
    mood: number;
    tags: string[];
    entry_date: string;
  }) => void;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('4');
  const [tags, setTags] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() && !title.trim()) return;
    onSubmit({
      title,
      content,
      mood: Number(mood),
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      entry_date: todayISO(),
    });
    setTitle('');
    setContent('');
    setTags('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New journal entry</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Title (optional)">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="A good day"
              autoFocus
            />
          </Field>
          <Field label="Entry">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind?"
              className="min-h-[140px]"
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Mood">
              <Select value={mood} onChange={(e) => setMood(e.target.value)}>
                <option value="5">😄 Great</option>
                <option value="4">🙂 Good</option>
                <option value="3">😐 Okay</option>
                <option value="2">😕 Low</option>
                <option value="1">😔 Rough</option>
              </Select>
            </Field>
            <Field label="Tags (comma-sep)">
              <Input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="work, health"
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save entry</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
