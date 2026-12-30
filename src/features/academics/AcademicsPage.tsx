import { useMemo, useState } from 'react';
import { Plus, GraduationCap, Trash2 } from 'lucide-react';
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
} from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { friendlyDate } from '@/lib/dates';
import {
  useCourses,
  useAssignments,
  useCreateCourse,
  useDeleteCourse,
  useCreateAssignment,
  useUpdateAssignment,
  useDeleteAssignment,
} from './hooks';
import { courseGradePct, letterGrade, computeGPA } from './grades';
import type { Assignment } from './api';

export default function AcademicsPage() {
  const { data: courses, isLoading } = useCourses();
  const { data: assignments } = useAssignments();
  const createCourse = useCreateCourse();
  const deleteCourse = useDeleteCourse();
  const createAssignment = useCreateAssignment();
  const updateAssignment = useUpdateAssignment();
  const deleteAssignment = useDeleteAssignment();

  const [courseOpen, setCourseOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const gradeByCourse = useMemo(() => {
    const map = new Map<string, number | null>();
    for (const c of courses ?? []) {
      const items = (assignments ?? []).filter((a) => a.course_id === c.id);
      map.set(c.id, courseGradePct(items));
    }
    return map;
  }, [courses, assignments]);

  const gpa = useMemo(
    () =>
      computeGPA(
        (courses ?? []).map((c) => ({
          credits: c.credits,
          grade_pct: gradeByCourse.get(c.id) ?? null,
        }))
      ),
    [courses, gradeByCourse]
  );

  return (
    <PageScaffold
      title="Academics"
      description="Courses, assignments, grades, and GPA."
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setAssignOpen(true)}>
            <Plus className="size-4" /> Assignment
          </Button>
          <Button onClick={() => setCourseOpen(true)}>
            <Plus className="size-4" /> Course
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : (courses?.length ?? 0) === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No courses yet"
          description="Add your courses to track assignments, grades, and GPA."
          action={
            <Button onClick={() => setCourseOpen(true)}>Add a course</Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardContent className="flex items-center justify-between py-5">
              <div>
                <p className="text-sm text-muted">Estimated GPA</p>
                <p className="font-display text-4xl font-semibold tabular">
                  {gpa != null ? gpa.toFixed(2) : '—'}
                </p>
              </div>
              <div className="text-right text-sm text-muted">
                <p>{courses?.length} courses</p>
                <p>{assignments?.length ?? 0} assignments</p>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {courses?.map((c) => {
              const pct = gradeByCourse.get(c.id) ?? null;
              const items = (assignments ?? [])
                .filter((a) => a.course_id === c.id)
                .slice(0, 5);
              return (
                <Card key={c.id}>
                  <CardHeader className="flex-row items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <span
                          className="size-3 rounded-full"
                          style={{ background: c.color ?? '#6d5ef8' }}
                        />
                        {c.name}
                      </CardTitle>
                      <p className="text-xs text-subtle">
                        {c.code} · {c.credits ?? '—'} cr · {c.term}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={pct != null ? 'accent' : 'neutral'}>
                        {pct != null
                          ? `${pct}% ${letterGrade(pct)}`
                          : 'No grades'}
                      </Badge>
                      <button
                        onClick={() => deleteCourse.mutate(c.id)}
                        className="text-subtle hover:text-danger"
                        aria-label="Delete course"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {items.length === 0 ? (
                      <p className="text-sm text-subtle">No assignments yet.</p>
                    ) : (
                      items.map((a) => (
                        <AssignmentRow
                          key={a.id}
                          a={a}
                          onToggleGraded={() =>
                            updateAssignment.mutate({
                              id: a.id,
                              patch: {
                                status:
                                  a.status === 'graded' ? 'todo' : 'graded',
                              },
                            })
                          }
                          onDelete={() => deleteAssignment.mutate(a.id)}
                        />
                      ))
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <CourseDialog
        open={courseOpen}
        onOpenChange={setCourseOpen}
        onSubmit={(v) => createCourse.mutate(v)}
      />
      <AssignmentDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        courses={courses ?? []}
        onSubmit={(v) => createAssignment.mutate(v)}
      />
    </PageScaffold>
  );
}

function AssignmentRow({
  a,
  onToggleGraded,
  onDelete,
}: {
  a: Assignment;
  onToggleGraded: () => void;
  onDelete: () => void;
}) {
  const tone =
    a.type === 'exam' ? 'danger' : a.type === 'project' ? 'warning' : 'neutral';
  return (
    <div className="group flex items-center justify-between gap-2 py-1 text-sm">
      <div className="flex min-w-0 items-center gap-2">
        <Badge variant={tone as 'danger' | 'warning' | 'neutral'}>
          {a.type}
        </Badge>
        <span className="truncate">{a.title}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-xs text-subtle">
        {a.grade_received != null && a.grade_max ? (
          <span className="tabular text-foreground">
            {a.grade_received}/{a.grade_max}
          </span>
        ) : a.due_at ? (
          <span>{friendlyDate(a.due_at)}</span>
        ) : null}
        <button
          onClick={onToggleGraded}
          className="opacity-0 group-hover:opacity-100 hover:text-foreground"
          title="Toggle graded"
        >
          {a.status === 'graded' ? 'Ungrade' : 'Graded'}
        </button>
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 hover:text-danger"
          aria-label="Delete"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function CourseDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (v: {
    name: string;
    code?: string;
    term?: string;
    credits?: number;
  }) => void;
}) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [term, setTerm] = useState('');
  const [credits, setCredits] = useState('3');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name, code, term, credits: Number(credits) || undefined });
    setName('');
    setCode('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New course</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              placeholder="Data Structures"
            />
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Code">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="CSE 2331"
              />
            </Field>
            <Field label="Term">
              <Input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Spring 2025"
              />
            </Field>
            <Field label="Credits">
              <Input
                type="number"
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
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
            <Button type="submit">Add course</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AssignmentDialog({
  open,
  onOpenChange,
  courses,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  courses: { id: string; name: string }[];
  onSubmit: (v: {
    course_id: string;
    title: string;
    type: Assignment['type'];
    due_at?: string | null;
    weight?: number;
  }) => void;
}) {
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<Assignment['type']>('homework');
  const [due, setDue] = useState('');
  const [weight, setWeight] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const course_id = courseId || courses[0]?.id;
    if (!course_id || !title.trim()) return;
    onSubmit({
      course_id,
      title,
      type,
      due_at: due ? new Date(due).toISOString() : null,
      weight: weight ? Number(weight) : undefined,
    });
    setTitle('');
    setDue('');
    setWeight('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New assignment</DialogTitle>
        </DialogHeader>
        {courses.length === 0 ? (
          <p className="text-sm text-muted">Add a course first.</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <Field label="Course">
              <Select
                value={courseId || courses[0]?.id}
                onChange={(e) => setCourseId(e.target.value)}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Title">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                placeholder="Problem set 5"
              />
            </Field>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Type">
                <Select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as Assignment['type'])
                  }
                >
                  <option value="homework">Homework</option>
                  <option value="project">Project</option>
                  <option value="quiz">Quiz</option>
                  <option value="exam">Exam</option>
                  <option value="paper">Paper</option>
                  <option value="other">Other</option>
                </Select>
              </Field>
              <Field label="Due">
                <Input
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
              </Field>
              <Field label="Weight %">
                <Input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="10"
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
              <Button type="submit">Add assignment</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
