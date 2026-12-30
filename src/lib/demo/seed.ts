import { supabase } from '@/lib/supabase';
import { addDays, subDays, format } from 'date-fns';

/**
 * Seeds realistic, interconnected demo data for the current user so NORTHSTAR
 * looks populated on first explore. Everything is tied to the user's own id and
 * written through the normal client, so RLS applies and only their rows are
 * touched. Safe to run once; `clearAllData` reverses it (and clears real data
 * too, by design — it's the "start fresh" button).
 */

const iso = (d: Date) => d.toISOString();
const day = (d: Date) => format(d, 'yyyy-MM-dd');
const now = new Date();

export async function seedDemoData(userId: string): Promise<void> {
  // ---- Goals (some with milestones) ----
  const { data: goals } = await supabase
    .from('goals')
    .insert([
      {
        user_id: userId,
        title: 'Finish the semester with a 3.8 GPA',
        category: 'Academics',
        target_date: day(addDays(now, 90)),
        status: 'active',
        progress: 62,
        color: 'module-academics',
      },
      {
        user_id: userId,
        title: 'Land a summer software internship',
        category: 'Career',
        target_date: day(addDays(now, 120)),
        status: 'active',
        progress: 40,
        color: 'module-career',
      },
      {
        user_id: userId,
        title: 'Build a 6-month emergency fund',
        category: 'Finance',
        target_date: day(addDays(now, 180)),
        metric_label: 'dollars saved',
        metric_target: 6000,
        metric_current: 2100,
        status: 'active',
        progress: 35,
        color: 'module-finances',
      },
      {
        user_id: userId,
        title: 'Run a half marathon',
        category: 'Wellness',
        target_date: day(addDays(now, 150)),
        status: 'active',
        progress: 28,
        color: 'module-wellness',
      },
    ])
    .select();

  const goalByTitle = (t: string) =>
    goals?.find((g) => g.title.startsWith(t))?.id;

  if (goals?.length) {
    await supabase.from('goal_milestones').insert([
      {
        user_id: userId,
        goal_id: goals[0].id,
        title: 'Ace midterms',
        done: true,
        sort_order: 0,
      },
      {
        user_id: userId,
        goal_id: goals[0].id,
        title: 'Finish final projects',
        done: false,
        sort_order: 1,
      },
      {
        user_id: userId,
        goal_id: goals[1].id,
        title: 'Polish resume',
        done: true,
        sort_order: 0,
      },
      {
        user_id: userId,
        goal_id: goals[1].id,
        title: 'Apply to 20 roles',
        done: false,
        sort_order: 1,
      },
      {
        user_id: userId,
        goal_id: goals[1].id,
        title: 'Complete 3 interviews',
        done: false,
        sort_order: 2,
      },
    ]);
  }

  // ---- Courses + assignments (OSU-flavored) ----
  const { data: courses } = await supabase
    .from('courses')
    .insert([
      {
        user_id: userId,
        name: 'Data Structures',
        code: 'CSE 2331',
        term: 'Spring 2025',
        credits: 3,
        color: '#3b82f6',
      },
      {
        user_id: userId,
        name: 'Linear Algebra',
        code: 'MATH 2568',
        term: 'Spring 2025',
        credits: 3,
        color: '#8b5cf6',
      },
      {
        user_id: userId,
        name: 'Microeconomics',
        code: 'ECON 2001',
        term: 'Spring 2025',
        credits: 3,
        color: '#10b981',
      },
    ])
    .select();

  if (courses?.length) {
    await supabase.from('assignments').insert([
      {
        user_id: userId,
        course_id: courses[0].id,
        title: 'Heap implementation',
        type: 'project',
        due_at: iso(addDays(now, 3)),
        weight: 15,
        status: 'in_progress',
      },
      {
        user_id: userId,
        course_id: courses[0].id,
        title: 'Midterm 2',
        type: 'exam',
        due_at: iso(addDays(now, 10)),
        weight: 25,
        status: 'todo',
      },
      {
        user_id: userId,
        course_id: courses[0].id,
        title: 'Problem set 4',
        type: 'homework',
        due_at: iso(subDays(now, 2)),
        weight: 5,
        status: 'graded',
        grade_received: 92,
        grade_max: 100,
      },
      {
        user_id: userId,
        course_id: courses[1].id,
        title: 'Eigenvalues worksheet',
        type: 'homework',
        due_at: iso(addDays(now, 1)),
        weight: 5,
        status: 'todo',
      },
      {
        user_id: userId,
        course_id: courses[1].id,
        title: 'Midterm 1',
        type: 'exam',
        due_at: iso(subDays(now, 5)),
        weight: 20,
        status: 'graded',
        grade_received: 88,
        grade_max: 100,
      },
      {
        user_id: userId,
        course_id: courses[2].id,
        title: 'Market structures essay',
        type: 'paper',
        due_at: iso(addDays(now, 6)),
        weight: 15,
        status: 'todo',
      },
    ]);
  }

  // ---- Tasks (some linked to a goal) ----
  const internshipGoal = goalByTitle('Land a summer');
  await supabase.from('tasks').insert([
    {
      user_id: userId,
      title: 'Review heap lecture notes',
      priority: 'high',
      due_at: iso(now),
      area: 'academics',
    },
    {
      user_id: userId,
      title: 'Update LinkedIn profile',
      priority: 'medium',
      due_at: iso(now),
      goal_id: internshipGoal ?? null,
      area: 'career',
    },
    {
      user_id: userId,
      title: 'Grocery shopping',
      priority: 'low',
      due_at: iso(addDays(now, 1)),
    },
    {
      user_id: userId,
      title: 'Submit internship application — Stripe',
      priority: 'urgent',
      due_at: iso(addDays(now, 2)),
      goal_id: internshipGoal ?? null,
      area: 'career',
    },
    {
      user_id: userId,
      title: 'Call mom',
      priority: 'medium',
      status: 'done',
      completed_at: iso(subDays(now, 1)),
    },
    {
      user_id: userId,
      title: 'Meal prep for the week',
      priority: 'low',
      due_at: iso(subDays(now, 1)),
    },
  ]);

  // ---- Events ----
  await supabase.from('events').insert([
    {
      user_id: userId,
      title: 'CSE office hours',
      start_at: iso(addDays(now, 1)),
      end_at: iso(addDays(now, 1)),
      location: 'Dreese Labs',
    },
    { user_id: userId, title: 'Gym with Alex', start_at: iso(addDays(now, 2)) },
    {
      user_id: userId,
      title: 'Career fair',
      start_at: iso(addDays(now, 5)),
      location: 'Ohio Union',
    },
  ]);

  // ---- Habits + recent logs (streaks) ----
  const { data: habits } = await supabase
    .from('habits')
    .insert([
      {
        user_id: userId,
        name: 'Morning workout',
        color: '#14b8a6',
        icon: 'dumbbell',
      },
      {
        user_id: userId,
        name: 'Read 20 pages',
        color: '#f59e0b',
        icon: 'book',
      },
      {
        user_id: userId,
        name: 'No late-night snacking',
        color: '#ef4444',
        icon: 'moon',
      },
      {
        user_id: userId,
        name: 'Study 1 hour',
        color: '#3b82f6',
        icon: 'graduation-cap',
      },
    ])
    .select();

  if (habits?.length) {
    const logs: { user_id: string; habit_id: string; date: string }[] = [];
    // Workout: 12-day streak; Read: sporadic; Study: 5-day streak.
    for (let i = 0; i < 12; i++)
      logs.push({
        user_id: userId,
        habit_id: habits[0].id,
        date: day(subDays(now, i)),
      });
    for (let i = 0; i < 20; i += 2)
      logs.push({
        user_id: userId,
        habit_id: habits[1].id,
        date: day(subDays(now, i)),
      });
    for (let i = 0; i < 5; i++)
      logs.push({
        user_id: userId,
        habit_id: habits[3].id,
        date: day(subDays(now, i)),
      });
    await supabase.from('habit_logs').insert(logs);
  }

  // ---- Finances ----
  const { data: accounts } = await supabase
    .from('accounts')
    .insert([
      {
        user_id: userId,
        name: 'Chase Checking',
        type: 'checking',
        opening_balance: 184000,
      },
      {
        user_id: userId,
        name: 'Ally Savings',
        type: 'savings',
        opening_balance: 210000,
      },
      {
        user_id: userId,
        name: 'Fidelity Brokerage',
        type: 'investment',
        opening_balance: 0,
      },
    ])
    .select();

  const checking = accounts?.[0]?.id ?? null;
  await supabase.from('transactions').insert([
    {
      user_id: userId,
      account_id: checking,
      type: 'income',
      amount: 120000,
      category: 'Paycheck',
      occurred_on: day(subDays(now, 3)),
      note: 'TA stipend',
    },
    {
      user_id: userId,
      account_id: checking,
      type: 'expense',
      amount: 4250,
      category: 'Food',
      occurred_on: day(now),
      note: 'Chipotle',
    },
    {
      user_id: userId,
      account_id: checking,
      type: 'expense',
      amount: 8999,
      category: 'Groceries',
      occurred_on: day(subDays(now, 1)),
    },
    {
      user_id: userId,
      account_id: checking,
      type: 'expense',
      amount: 1500,
      category: 'Transport',
      occurred_on: day(subDays(now, 2)),
    },
    {
      user_id: userId,
      account_id: checking,
      type: 'expense',
      amount: 6000,
      category: 'Subscriptions',
      occurred_on: day(subDays(now, 4)),
      note: 'Spotify + iCloud',
    },
    {
      user_id: userId,
      account_id: checking,
      type: 'expense',
      amount: 3200,
      category: 'Food',
      occurred_on: day(subDays(now, 5)),
    },
  ]);
  await supabase.from('budgets').insert([
    {
      user_id: userId,
      category: 'Food',
      month: day(new Date(now.getFullYear(), now.getMonth(), 1)),
      limit_amount: 30000,
    },
    {
      user_id: userId,
      category: 'Groceries',
      month: day(new Date(now.getFullYear(), now.getMonth(), 1)),
      limit_amount: 20000,
    },
  ]);
  if (accounts?.[2]) {
    await supabase.from('holdings').insert([
      {
        user_id: userId,
        account_id: accounts[2].id,
        label: 'VTI',
        quantity: 6,
        value_amount: 180000,
      },
      {
        user_id: userId,
        account_id: accounts[2].id,
        label: 'AAPL',
        quantity: 4,
        value_amount: 92000,
      },
    ]);
  }

  // ---- Wellness ----
  await supabase.from('workouts').insert([
    {
      user_id: userId,
      type: 'Run',
      performed_at: iso(subDays(now, 1)),
      duration_min: 32,
      intensity: 'medium',
      notes: '5k easy',
    },
    {
      user_id: userId,
      type: 'Strength',
      performed_at: iso(subDays(now, 2)),
      duration_min: 45,
      intensity: 'high',
    },
  ]);
  const wm: {
    user_id: string;
    metric: 'weight' | 'sleep_hours';
    value: number;
    recorded_on: string;
  }[] = [];
  for (let i = 0; i < 14; i++) {
    wm.push({
      user_id: userId,
      metric: 'sleep_hours',
      value: 6.5 + Math.random() * 1.8,
      recorded_on: day(subDays(now, i)),
    });
    wm.push({
      user_id: userId,
      metric: 'weight',
      value: 165 - i * 0.1,
      recorded_on: day(subDays(now, i)),
    });
  }
  await supabase.from('wellness_metrics').insert(wm);

  // ---- Career ----
  await supabase.from('applications').insert([
    {
      user_id: userId,
      company: 'Stripe',
      role: 'SWE Intern',
      stage: 'applied',
      applied_on: day(subDays(now, 4)),
    },
    {
      user_id: userId,
      company: 'Vercel',
      role: 'Frontend Intern',
      stage: 'interview',
      applied_on: day(subDays(now, 10)),
    },
    {
      user_id: userId,
      company: 'Datadog',
      role: 'SWE Intern',
      stage: 'screen',
      applied_on: day(subDays(now, 7)),
    },
    {
      user_id: userId,
      company: 'Local Startup',
      role: 'Full-stack Intern',
      stage: 'saved',
    },
  ]);
  await supabase.from('projects').insert([
    {
      user_id: userId,
      title: 'NORTHSTAR',
      description: 'Personal operating system',
      tech: ['React', 'TypeScript', 'Supabase'],
      status: 'building',
      goal_id: internshipGoal ?? null,
    },
    {
      user_id: userId,
      title: 'Portfolio site',
      description: 'Personal website',
      tech: ['Next.js'],
      status: 'shipped',
      live_url: 'https://example.com',
    },
  ]);
  await supabase.from('skills').insert([
    {
      user_id: userId,
      name: 'TypeScript',
      level: 4,
      target_level: 5,
      category: 'Languages',
    },
    {
      user_id: userId,
      name: 'React',
      level: 4,
      target_level: 5,
      category: 'Frontend',
    },
    {
      user_id: userId,
      name: 'SQL',
      level: 3,
      target_level: 4,
      category: 'Backend',
    },
    {
      user_id: userId,
      name: 'System Design',
      level: 2,
      target_level: 4,
      category: 'Fundamentals',
    },
  ]);

  // ---- Journal ----
  await supabase.from('journal_entries').insert([
    {
      user_id: userId,
      entry_date: day(now),
      title: 'A solid day',
      content:
        'Knocked out the heap project outline and hit the gym. Feeling in control.',
      mood: 4,
      tags: ['productive'],
    },
    {
      user_id: userId,
      entry_date: day(subDays(now, 1)),
      title: 'Tired but okay',
      content: 'Long study session. Need better sleep.',
      mood: 3,
      tags: ['study'],
    },
    {
      user_id: userId,
      entry_date: day(subDays(now, 3)),
      content: 'Applied to Stripe. Nervous but hopeful.',
      mood: 4,
      tags: ['career'],
    },
  ]);

  // Mark that this user has been seeded.
  await supabase
    .from('profiles')
    .update({ preferences: { demo_seeded: true, onboarded: true } })
    .eq('id', userId);
}

/**
 * Deletes ALL of the user's data across every table. Used by the "clear demo
 * data / start fresh" control. Order respects foreign keys (children first),
 * though ON DELETE CASCADE would also handle most of it.
 */
export async function clearAllData(userId: string): Promise<void> {
  const tables = [
    'ai_messages',
    'ai_conversations',
    'ai_insights',
    'habit_logs',
    'habits',
    'goal_milestones',
    'tasks',
    'goals',
    'assignments',
    'study_sessions',
    'courses',
    'transactions',
    'budgets',
    'holdings',
    'accounts',
    'workout_exercises',
    'workouts',
    'nutrition_logs',
    'wellness_metrics',
    'journal_entries',
    'applications',
    'projects',
    'skills',
    'events',
    'notes',
  ] as const;

  for (const table of tables) {
    await supabase.from(table).delete().eq('user_id', userId);
  }

  await supabase
    .from('profiles')
    .update({ preferences: { demo_seeded: false, onboarded: true } })
    .eq('id', userId);
}
