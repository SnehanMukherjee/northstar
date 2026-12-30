import type { Assignment } from './api';

/**
 * Grade math — pure functions so they are easy to unit test (no DB, no React).
 * These mirror the course_grades SQL view for client-side display and what-if.
 */

/** Weighted current grade % from graded assignments only. null if none graded. */
export function courseGradePct(assignments: Assignment[]): number | null {
  const graded = assignments.filter(
    (a) =>
      a.grade_received != null &&
      a.grade_max != null &&
      a.grade_max > 0 &&
      a.weight != null
  );
  if (graded.length === 0) return null;
  const totalWeight = graded.reduce((s, a) => s + (a.weight ?? 0), 0);
  if (totalWeight === 0) return null;
  const weighted = graded.reduce(
    (s, a) => s + (a.grade_received! / a.grade_max!) * (a.weight ?? 0),
    0
  );
  return Math.round((weighted / totalWeight) * 1000) / 10;
}

/** Letter grade from a percentage, US scale. */
export function letterGrade(pct: number | null): string {
  if (pct == null) return '—';
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A-';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B-';
  if (pct >= 77) return 'C+';
  if (pct >= 73) return 'C';
  if (pct >= 70) return 'C-';
  if (pct >= 60) return 'D';
  return 'F';
}

/** 4.0-scale grade points from a percentage. */
export function gradePoints(pct: number | null): number | null {
  if (pct == null) return null;
  if (pct >= 93) return 4.0;
  if (pct >= 90) return 3.7;
  if (pct >= 87) return 3.3;
  if (pct >= 83) return 3.0;
  if (pct >= 80) return 2.7;
  if (pct >= 77) return 2.3;
  if (pct >= 73) return 2.0;
  if (pct >= 70) return 1.7;
  if (pct >= 60) return 1.0;
  return 0.0;
}

/** Credit-weighted GPA across courses that have a grade. null if none. */
export function computeGPA(
  courses: { credits: number | null; grade_pct: number | null }[]
): number | null {
  const graded = courses.filter(
    (c) => c.grade_pct != null && (c.credits ?? 0) > 0
  );
  if (graded.length === 0) return null;
  const totalCredits = graded.reduce((s, c) => s + (c.credits ?? 0), 0);
  const points = graded.reduce(
    (s, c) => s + (gradePoints(c.grade_pct) ?? 0) * (c.credits ?? 0),
    0
  );
  return Math.round((points / totalCredits) * 100) / 100;
}
