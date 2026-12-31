import { useMemo, useState } from 'react';
import { Plus, HeartPulse, Dumbbell, Moon, Scale, Trash2 } from 'lucide-react';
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
  Input,
  Field,
  Select,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { Sparkline } from '@/components/Sparkline';
import { friendlyDate } from '@/lib/dates';
import { todayISO } from '@/lib/dates';
import {
  useWorkouts,
  useMetrics,
  useCreateWorkout,
  useDeleteWorkout,
  useUpsertMetric,
} from './hooks';
import type { Workout } from './api';

export default function WellnessPage() {
  const { data: workouts, isLoading } = useWorkouts();
  const { data: metrics } = useMetrics();
  const createWorkout = useCreateWorkout();
  const deleteWorkout = useDeleteWorkout();
  const upsertMetric = useUpsertMetric();

  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [metricOpen, setMetricOpen] = useState(false);

  const series = useMemo(() => {
    const pick = (m: string) =>
      (metrics ?? [])
        .filter((x) => x.metric === m)
        .sort((a, b) => a.recorded_on.localeCompare(b.recorded_on))
        .map((x) => x.value);
    return {
      weight: pick('weight'),
      sleep: pick('sleep_hours'),
    };
  }, [metrics]);

  const workoutsThisWeek = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return (workouts ?? []).filter(
      (w) => new Date(w.performed_at).getTime() >= weekAgo
    ).length;
  }, [workouts]);

  if (isLoading)
    return (
      <PageScaffold title="Wellness">
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </PageScaffold>
    );

  const empty = (workouts?.length ?? 0) === 0 && (metrics?.length ?? 0) === 0;

  return (
    <PageScaffold
      title="Wellness"
      description="Workouts, sleep, and weight trends."
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setMetricOpen(true)}>
            <Plus className="size-4" /> Log metric
          </Button>
          <Button onClick={() => setWorkoutOpen(true)}>
            <Plus className="size-4" /> Workout
          </Button>
        </div>
      }
    >
      {empty ? (
        <EmptyState
          icon={HeartPulse}
          title="No wellness data yet"
          description="Log a workout or a metric, or load demo data from Settings."
          action={
            <Button onClick={() => setWorkoutOpen(true)}>Log a workout</Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <TrendCard
              label="Workouts this week"
              value={String(workoutsThisWeek)}
              icon={Dumbbell}
              tone="text-module-wellness"
            />
            <TrendCard
              label="Sleep (latest)"
              value={
                series.sleep.length
                  ? `${series.sleep.at(-1)!.toFixed(1)}h`
                  : '—'
              }
              icon={Moon}
              tone="text-info"
              series={series.sleep}
            />
            <TrendCard
              label="Weight (latest)"
              value={
                series.weight.length
                  ? `${series.weight.at(-1)!.toFixed(1)}`
                  : '—'
              }
              icon={Scale}
              tone="text-warning"
              series={series.weight}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent workouts</CardTitle>
            </CardHeader>
            <CardContent>
              {(workouts?.length ?? 0) === 0 ? (
                <p className="py-4 text-sm text-subtle">No workouts logged.</p>
              ) : (
                <ul className="divide-y divide-border/60">
                  {workouts?.map((w) => (
                    <WorkoutRow
                      key={w.id}
                      w={w}
                      onDelete={() => deleteWorkout.mutate(w.id)}
                    />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <WorkoutDialog
        open={workoutOpen}
        onOpenChange={setWorkoutOpen}
        onSubmit={(v) => createWorkout.mutate(v)}
      />
      <MetricDialog
        open={metricOpen}
        onOpenChange={setMetricOpen}
        onSubmit={(v) => upsertMetric.mutate(v)}
      />
    </PageScaffold>
  );
}

function TrendCard({
  label,
  value,
  icon: Icon,
  tone,
  series,
}: {
  label: string;
  value: string;
  icon: typeof Dumbbell;
  tone: string;
  series?: number[];
}) {
  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex items-center justify-between">
          <div className={`rounded-lg bg-elevated p-2 ${tone}`}>
            <Icon className="size-5" />
          </div>
          {series && series.length > 1 ? (
            <Sparkline
              values={series}
              width={90}
              height={32}
              stroke="hsl(var(--muted))"
            />
          ) : null}
        </div>
        <p className="mt-3 font-display text-2xl font-semibold tabular leading-none">
          {value}
        </p>
        <p className="mt-1 text-xs text-muted">{label}</p>
      </CardContent>
    </Card>
  );
}

function WorkoutRow({ w, onDelete }: { w: Workout; onDelete: () => void }) {
  return (
    <li className="group flex items-center justify-between py-2 text-sm">
      <div>
        <p className="font-medium">{w.type}</p>
        <p className="text-xs text-subtle">
          {friendlyDate(w.performed_at)}
          {w.duration_min ? ` · ${w.duration_min} min` : ''}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {w.intensity ? <Badge variant="outline">{w.intensity}</Badge> : null}
        <button
          onClick={onDelete}
          className="text-subtle opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
          aria-label="Delete"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </li>
  );
}

function WorkoutDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: {
    type: string;
    duration_min: number | null;
    intensity: Workout['intensity'];
    performed_at: string;
  }) => void;
}) {
  const [type, setType] = useState('Run');
  const [duration, setDuration] = useState('');
  const [intensity, setIntensity] = useState<Workout['intensity']>('medium');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!type.trim()) return;
    onSubmit({
      type,
      duration_min: duration ? Number(duration) : null,
      intensity,
      performed_at: new Date().toISOString(),
    });
    setDuration('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log workout</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Type">
            <Input
              value={type}
              onChange={(e) => setType(e.target.value)}
              placeholder="Run, Strength, Yoga…"
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Duration (min)">
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="30"
              />
            </Field>
            <Field label="Intensity">
              <Select
                value={intensity ?? 'medium'}
                onChange={(e) =>
                  setIntensity(e.target.value as Workout['intensity'])
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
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
            <Button type="submit">Log</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MetricDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: {
    metric: 'weight' | 'sleep_hours' | 'water_ml' | 'mood' | 'steps';
    value: number;
    recorded_on: string;
  }) => void;
}) {
  const [metric, setMetric] = useState<
    'weight' | 'sleep_hours' | 'water_ml' | 'mood' | 'steps'
  >('weight');
  const [value, setValue] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = parseFloat(value);
    if (Number.isNaN(v)) return;
    onSubmit({ metric, value: v, recorded_on: todayISO() });
    setValue('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log metric</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Metric">
            <Select
              value={metric}
              onChange={(e) => setMetric(e.target.value as typeof metric)}
            >
              <option value="weight">Weight</option>
              <option value="sleep_hours">Sleep (hours)</option>
              <option value="water_ml">Water (ml)</option>
              <option value="mood">Mood (1-5)</option>
              <option value="steps">Steps</option>
            </Select>
          </Field>
          <Field label="Value">
            <Input
              type="number"
              step="0.1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoFocus
            />
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Log</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
