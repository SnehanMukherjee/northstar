import { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { subDays, format, eachDayOfInterval } from 'date-fns';
import { PageScaffold } from '@/components/PageScaffold';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
} from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { useTransactions } from '@/features/finances/hooks';
import { summarizeMonth } from '@/features/finances/calc';
import { useHabits } from '@/features/goals/hooks';
import { useMetrics } from '@/features/wellness/hooks';
import { useCourses, useAssignments } from '@/features/academics/hooks';
import { courseGradePct } from '@/features/academics/grades';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';

const CHART_COLORS = [
  '#6d5ef8',
  '#10b981',
  '#f59e0b',
  '#3b82f6',
  '#ef4444',
  '#14b8a6',
  '#a855f7',
];

export default function AnalyticsPage() {
  const { data: txns } = useTransactions();
  const { data: habits } = useHabits();
  const { data: metrics } = useMetrics();
  const { data: courses } = useCourses();
  const { data: assignments } = useAssignments();

  // Habit logs over the last 30 days (aggregate count per day) via a query.
  const { data: habitLogs } = useQuery({
    queryKey: ['habit_logs', 'analytics'],
    queryFn: async () => {
      const since = subDays(new Date(), 29).toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from('habit_logs')
        .select('date')
        .gte('date', since);
      if (error) throw error;
      return data ?? [];
    },
  });

  const spendData = useMemo(() => {
    const s = summarizeMonth(txns ?? []);
    return s.byCategory.slice(0, 7).map((c) => ({
      name: c.category,
      value: c.amount / 100,
    }));
  }, [txns]);

  const habitTrend = useMemo(() => {
    const days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date(),
    });
    const counts = new Map<string, number>();
    for (const l of habitLogs ?? [])
      counts.set(l.date, (counts.get(l.date) ?? 0) + 1);
    return days.map((d) => {
      const key = format(d, 'yyyy-MM-dd');
      return { day: format(d, 'M/d'), count: counts.get(key) ?? 0 };
    });
  }, [habitLogs]);

  const weightTrend = useMemo(
    () =>
      (metrics ?? [])
        .filter((m) => m.metric === 'weight')
        .sort((a, b) => a.recorded_on.localeCompare(b.recorded_on))
        .map((m) => ({
          day: format(new Date(m.recorded_on), 'M/d'),
          value: m.value,
        })),
    [metrics]
  );

  const gradeData = useMemo(
    () =>
      (courses ?? [])
        .map((c) => {
          const pct = courseGradePct(
            (assignments ?? []).filter((a) => a.course_id === c.id)
          );
          return pct != null ? { name: c.code ?? c.name, value: pct } : null;
        })
        .filter(Boolean) as { name: string; value: number }[],
    [courses, assignments]
  );

  const hasAnyData =
    (txns?.length ?? 0) > 0 ||
    (habits?.length ?? 0) > 0 ||
    (metrics?.length ?? 0) > 0 ||
    (courses?.length ?? 0) > 0;

  if (!hasAnyData)
    return (
      <PageScaffold
        title="Analytics"
        description="Progress across every area of life."
      >
        <EmptyState
          icon={BarChart3}
          title="No data to analyze yet"
          description="Use the app for a bit, or load demo data from Settings, and insights will appear here."
        />
      </PageScaffold>
    );

  return (
    <PageScaffold
      title="Analytics"
      description="Progress across every area of life."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Habit consistency (30 days)">
          {habitTrend.some((d) => d.count > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={habitTrend}
                margin={{ left: -20, right: 8, top: 8 }}
              >
                <defs>
                  <linearGradient id="habitFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6d5ef8" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6d5ef8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(240 6% 18%)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: '#a1a1aa' }}
                  interval={4}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#a1a1aa' }}
                  allowDecimals={false}
                />
                <Tooltip content={<DarkTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#6d5ef8"
                  fill="url(#habitFill)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <NoData />
          )}
        </ChartCard>

        <ChartCard title="Spending by category (this month)">
          {spendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={spendData}
                margin={{ left: -10, right: 8, top: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(240 6% 18%)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#a1a1aa' }}
                />
                <YAxis tick={{ fontSize: 10, fill: '#a1a1aa' }} />
                <Tooltip content={<DarkTooltip money />} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {spendData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={CHART_COLORS[i % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <NoData />
          )}
        </ChartCard>

        <ChartCard title="Weight trend">
          {weightTrend.length > 1 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={weightTrend}
                margin={{ left: -20, right: 8, top: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(240 6% 18%)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: '#a1a1aa' }}
                  interval={2}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#a1a1aa' }}
                  domain={['dataMin - 2', 'dataMax + 2']}
                />
                <Tooltip content={<DarkTooltip />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#f59e0b"
                  fill="transparent"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <NoData />
          )}
        </ChartCard>

        <ChartCard title="Course grades">
          {gradeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={gradeData}
                margin={{ left: -10, right: 8, top: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(240 6% 18%)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#a1a1aa' }}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#a1a1aa' }}
                  domain={[0, 100]}
                />
                <Tooltip content={<DarkTooltip suffix="%" />} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <NoData />
          )}
        </ChartCard>
      </div>
    </PageScaffold>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function NoData() {
  return (
    <div className="flex h-[220px] items-center justify-center text-sm text-subtle">
      Not enough data yet.
    </div>
  );
}

interface TooltipProps {
  active?: boolean;
  payload?: { value: number; name?: string }[];
  label?: string;
  money?: boolean;
  suffix?: string;
}

function DarkTooltip({ active, payload, label, money, suffix }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="rounded-md border border-border bg-elevated px-2.5 py-1.5 text-xs shadow-elevated">
      {label ? <p className="text-subtle">{label}</p> : null}
      <p className="font-medium text-foreground">
        {money ? formatMoney(Math.round(v * 100)) : `${v}${suffix ?? ''}`}
      </p>
    </div>
  );
}
