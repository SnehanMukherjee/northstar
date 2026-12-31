import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './shell/AppLayout';
import { RequireAuth } from './RequireAuth';
import { PageLoader } from '@/components/PageLoader';

/**
 * Routes are lazy-loaded so each module ships in its own chunk — the initial
 * bundle stays small and the dashboard paints fast (performance requirement).
 */
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const PlannerPage = lazy(() => import('@/features/planner/PlannerPage'));
const AcademicsPage = lazy(() => import('@/features/academics/AcademicsPage'));
const GoalsPage = lazy(() => import('@/features/goals/GoalsPage'));
const FinancesPage = lazy(() => import('@/features/finances/FinancesPage'));
const WellnessPage = lazy(() => import('@/features/wellness/WellnessPage'));
const CareerPage = lazy(() => import('@/features/career/CareerPage'));
const JournalPage = lazy(() => import('@/features/journal/JournalPage'));
const AnalyticsPage = lazy(() => import('@/features/analytics/AnalyticsPage'));
const AiPage = lazy(() => import('@/features/ai/AiPage'));
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'));
const AuthPage = lazy(() => import('@/features/auth/AuthPage'));
const NotFoundPage = lazy(() => import('@/features/NotFoundPage'));

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  {
    // Public auth screen — outside the protected shell.
    path: '/auth',
    element: withSuspense(<AuthPage />),
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: withSuspense(<DashboardPage />) },
      { path: 'planner', element: withSuspense(<PlannerPage />) },
      { path: 'academics', element: withSuspense(<AcademicsPage />) },
      { path: 'goals', element: withSuspense(<GoalsPage />) },
      { path: 'finances', element: withSuspense(<FinancesPage />) },
      { path: 'wellness', element: withSuspense(<WellnessPage />) },
      { path: 'career', element: withSuspense(<CareerPage />) },
      { path: 'journal', element: withSuspense(<JournalPage />) },
      { path: 'analytics', element: withSuspense(<AnalyticsPage />) },
      { path: 'ai', element: withSuspense(<AiPage />) },
      { path: 'settings', element: withSuspense(<SettingsPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
]);
