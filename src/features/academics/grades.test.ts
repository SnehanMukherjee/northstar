import { describe, it, expect } from 'vitest';
import { courseGradePct, letterGrade, gradePoints, computeGPA } from './grades';
import type { Assignment } from './api';

function a(
  grade_received: number | null,
  grade_max: number | null,
  weight: number | null
): Assignment {
  return {
    id: 'x',
    user_id: 'u',
    course_id: 'c',
    title: 't',
    type: 'homework',
    due_at: null,
    weight,
    status: 'graded',
    grade_received,
    grade_max,
    created_at: '',
    updated_at: '',
  };
}

describe('courseGradePct', () => {
  it('returns null when nothing is graded', () => {
    expect(courseGradePct([a(null, null, 10)])).toBeNull();
  });

  it('computes a weighted percentage from graded items', () => {
    // 90/100 @ weight 50, 80/100 @ weight 50 -> 85%
    expect(courseGradePct([a(90, 100, 50), a(80, 100, 50)])).toBe(85);
  });

  it('respects unequal weights', () => {
    // 100% @ 80, 50% @ 20 -> (1*80 + 0.5*20)/100 = 90%
    expect(courseGradePct([a(100, 100, 80), a(50, 100, 20)])).toBe(90);
  });

  it('ignores ungraded items in the weight total', () => {
    expect(courseGradePct([a(90, 100, 50), a(null, null, 50)])).toBe(90);
  });
});

describe('letterGrade', () => {
  it('maps percentages to letters', () => {
    expect(letterGrade(95)).toBe('A');
    expect(letterGrade(91)).toBe('A-');
    expect(letterGrade(85)).toBe('B');
    expect(letterGrade(55)).toBe('F');
    expect(letterGrade(null)).toBe('—');
  });
});

describe('gradePoints', () => {
  it('maps to 4.0 scale', () => {
    expect(gradePoints(95)).toBe(4.0);
    expect(gradePoints(83)).toBe(3.0);
    expect(gradePoints(null)).toBeNull();
  });
});

describe('computeGPA', () => {
  it('returns null with no graded courses', () => {
    expect(computeGPA([{ credits: 3, grade_pct: null }])).toBeNull();
  });

  it('credit-weights grade points', () => {
    // A (4.0) x3 credits, B (3.0) x1 credit -> (12+3)/4 = 3.75
    const gpa = computeGPA([
      { credits: 3, grade_pct: 95 },
      { credits: 1, grade_pct: 85 },
    ]);
    expect(gpa).toBe(3.75);
  });
});
