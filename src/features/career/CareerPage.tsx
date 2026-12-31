import { useMemo, useState } from 'react';
import { Plus, Briefcase, Trash2, ExternalLink } from 'lucide-react';
import { PageScaffold } from '@/components/PageScaffold';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  EmptyState,
  Badge,
  Progress,
  Input,
  Field,
  Select,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { cn } from '@/lib/utils';
import {
  useApplications,
  useProjects,
  useSkills,
  useCreateApplication,
  useUpdateApplication,
  useDeleteApplication,
  useCreateProject,
  useDeleteProject,
  useCreateSkill,
  useDeleteSkill,
} from './hooks';
import type { Application } from './api';

type Tab = 'applications' | 'projects' | 'skills';

const STAGES: { id: Application['stage']; label: string }[] = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'screen', label: 'Screen' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
];

export default function CareerPage() {
  const [tab, setTab] = useState<Tab>('applications');
  return (
    <PageScaffold
      title="Career"
      description="Applications, projects, and skills."
      actions={
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
          {(['applications', 'projects', 'skills'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'rounded px-3 py-1 text-sm font-medium capitalize transition-colors',
                tab === t
                  ? 'bg-elevated text-foreground'
                  : 'text-muted hover:text-foreground'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      }
    >
      {tab === 'applications' ? (
        <ApplicationsBoard />
      ) : tab === 'projects' ? (
        <ProjectsTab />
      ) : (
        <SkillsTab />
      )}
    </PageScaffold>
  );
}

function ApplicationsBoard() {
  const { data: apps, isLoading } = useApplications();
  const createApp = useCreateApplication();
  const updateApp = useUpdateApplication();
  const deleteApp = useDeleteApplication();
  const [open, setOpen] = useState(false);

  const byStage = useMemo(() => {
    const m = new Map<Application['stage'], Application[]>();
    for (const s of STAGES) m.set(s.id, []);
    m.set('rejected', []);
    m.set('accepted', []);
    for (const a of apps ?? []) m.get(a.stage)?.push(a);
    return m;
  }, [apps]);

  if (isLoading) return <Skeleton className="h-64" />;

  if ((apps?.length ?? 0) === 0)
    return (
      <>
        <EmptyState
          icon={Briefcase}
          title="No applications yet"
          description="Track internship and job applications through each stage."
          action={
            <Button onClick={() => setOpen(true)}>Add application</Button>
          }
        />
        <ApplicationDialog
          open={open}
          onOpenChange={setOpen}
          onSubmit={(v) => createApp.mutate(v)}
        />
      </>
    );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" /> Add application
        </Button>
      </div>
      {/* Horizontal scroll kanban on mobile; grid on desktop */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {STAGES.map((stage) => {
          const items = byStage.get(stage.id) ?? [];
          return (
            <div key={stage.id} className="rounded-lg bg-surface/50 p-2">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-subtle">
                  {stage.label}
                </span>
                <span className="text-xs text-subtle">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.map((a) => (
                  <div
                    key={a.id}
                    className="group rounded-md border border-border bg-base p-2.5"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {a.company}
                        </p>
                        {a.role ? (
                          <p className="truncate text-xs text-muted">
                            {a.role}
                          </p>
                        ) : null}
                      </div>
                      <button
                        onClick={() => deleteApp.mutate(a.id)}
                        className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                        aria-label="Delete"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    {/* Advance stage */}
                    <Select
                      value={a.stage}
                      onChange={(e) =>
                        updateApp.mutate({
                          id: a.id,
                          patch: {
                            stage: e.target.value as Application['stage'],
                          },
                        })
                      }
                      className="mt-2 h-8 text-xs"
                    >
                      {STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                      <option value="rejected">Rejected</option>
                      <option value="accepted">Accepted</option>
                    </Select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <ApplicationDialog
        open={open}
        onOpenChange={setOpen}
        onSubmit={(v) => createApp.mutate(v)}
      />
    </div>
  );
}

function ProjectsTab() {
  const { data: projects, isLoading } = useProjects();
  const createProject = useCreateProject();
  const deleteProject = useDeleteProject();
  const [open, setOpen] = useState(false);

  if (isLoading) return <Skeleton className="h-48" />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" /> New project
        </Button>
      </div>
      {(projects?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No projects yet"
          description="Showcase what you're building."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects?.map((p) => (
            <Card key={p.id} className="group">
              <CardHeader className="flex-row items-start justify-between">
                <div>
                  <CardTitle className="text-base">{p.title}</CardTitle>
                  <Badge variant="accent" className="mt-1 capitalize">
                    {p.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {p.live_url ? (
                    <a
                      href={p.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-subtle hover:text-foreground"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  ) : null}
                  <button
                    onClick={() => deleteProject.mutate(p.id)}
                    className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                    aria-label="Delete"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </CardHeader>
              <CardContent>
                {p.description ? (
                  <p className="text-sm text-muted">{p.description}</p>
                ) : null}
                {p.tech.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.tech.map((t) => (
                      <Badge key={t} variant="outline">
                        {t}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <ProjectDialog
        open={open}
        onOpenChange={setOpen}
        onSubmit={(v) => createProject.mutate(v)}
      />
    </div>
  );
}

function SkillsTab() {
  const { data: skills, isLoading } = useSkills();
  const createSkill = useCreateSkill();
  const deleteSkill = useDeleteSkill();
  const [name, setName] = useState('');
  const [level, setLevel] = useState('3');

  if (isLoading) return <Skeleton className="h-48" />;

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    createSkill.mutate({ name: name.trim(), level: Number(level) });
    setName('');
  }

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New skill (e.g. TypeScript)…"
        />
        <Select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="w-28"
        >
          <option value="1">Level 1</option>
          <option value="2">Level 2</option>
          <option value="3">Level 3</option>
          <option value="4">Level 4</option>
          <option value="5">Level 5</option>
        </Select>
        <Button type="submit" size="icon" aria-label="Add skill">
          <Plus className="size-5" />
        </Button>
      </form>
      {(skills?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No skills yet"
          description="Track skills and target levels."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {skills?.map((s) => (
            <Card key={s.id} className="group p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  {s.category ? (
                    <p className="text-xs text-subtle">{s.category}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">
                    {s.level}
                    {s.target_level ? ` → ${s.target_level}` : ''}
                  </span>
                  <button
                    onClick={() => deleteSkill.mutate(s.id)}
                    className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                    aria-label="Delete"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <Progress
                value={(s.level / 5) * 100}
                indicatorClassName="bg-module-career"
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ApplicationDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: {
    company: string;
    role: string;
    stage: Application['stage'];
  }) => void;
}) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [stage, setStage] = useState<Application['stage']>('saved');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim()) return;
    onSubmit({ company, role, stage });
    setCompany('');
    setRole('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New application</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Company">
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Stripe"
              autoFocus
            />
          </Field>
          <Field label="Role">
            <Input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="SWE Intern"
            />
          </Field>
          <Field label="Stage">
            <Select
              value={stage}
              onChange={(e) => setStage(e.target.value as Application['stage'])}
            >
              {STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProjectDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: {
    title: string;
    description: string;
    tech: string[];
    status: 'idea' | 'building' | 'shipped' | 'archived';
  }) => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tech, setTech] = useState('');
  const [status, setStatus] = useState<
    'idea' | 'building' | 'shipped' | 'archived'
  >('building');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title,
      description,
      tech: tech
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status,
    });
    setTitle('');
    setDescription('');
    setTech('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Title">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="NORTHSTAR"
              autoFocus
            />
          </Field>
          <Field label="Description">
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What it does"
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Tech (comma-sep)">
              <Input
                value={tech}
                onChange={(e) => setTech(e.target.value)}
                placeholder="React, Supabase"
              />
            </Field>
            <Field label="Status">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="idea">Idea</option>
                <option value="building">Building</option>
                <option value="shipped">Shipped</option>
                <option value="archived">Archived</option>
              </Select>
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
            <Button type="submit">Add project</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
