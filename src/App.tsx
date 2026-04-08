import { useState } from 'react';
import type { ScheduleResult } from './types';
import { students, teachers, courses } from './data';
import { runScheduler } from './scheduler/engine';

import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import InputSummary from './components/InputSummary';
import StudentScheduleCard from './components/StudentScheduleCard';
import TeacherScheduleCard from './components/TeacherScheduleCard';
import SectionTable from './components/SectionTable';
import ConflictPanel from './components/ConflictPanel';

// ── Lookup maps ────────────────────────────────────────────────────────────────
const courseNameMap: Record<string, string> = Object.fromEntries(
  courses.map((c) => [c.id, c.name]),
);
const teacherNameMap: Record<string, string> = Object.fromEntries(
  teachers.map((t) => [t.id, t.name]),
);
const studentNameMap: Record<string, string> = Object.fromEntries(
  students.map((s) => [s.id, s.name]),
);

// ── Section heading component ──────────────────────────────────────────────────
function SectionHeading({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex items-baseline gap-3 mb-4">
      <h2 className="text-base font-semibold text-slate-700">{title}</h2>
      {count !== undefined && (
        <span className="text-xs text-slate-400">{count} items</span>
      )}
    </div>
  );
}

export default function App() {
  const [result, setResult] = useState<ScheduleResult | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  function handleGenerate() {
    setIsGenerating(true);
    // Small timeout so the button state renders before the engine runs
    setTimeout(() => {
      const r = runScheduler(students, teachers, courses);
      setResult(r);
      setHasGenerated(true);
      setIsGenerating(false);
    }, 50);
  }

  function handleReset() {
    setResult(null);
    setHasGenerated(false);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        onGenerate={handleGenerate}
        onReset={handleReset}
        hasGenerated={hasGenerated}
        isGenerating={isGenerating}
      />

      <main className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-10">
        {/* ── Input Summary (always visible) ─────────────────────────────── */}
        <InputSummary students={students} teachers={teachers} courses={courses} />

        {/* ── Post-generation sections ────────────────────────────────────── */}
        {result && (
          <>
            {/* Results summary cards */}
            <section>
              <SectionHeading title="Schedule Results" />
              <SummaryCards
                stats={[
                  { label: 'Students Scheduled', value: result.summary.totalStudents },
                  { label: 'Sections Created',   value: result.summary.totalSections },
                  { label: 'Teacher Assignments', value: result.summary.totalTeacherAssignments },
                  {
                    label: 'Unresolved Requests',
                    value: result.summary.unresolvedRequests,
                    highlight: result.summary.unresolvedRequests > 0,
                  },
                  {
                    label: 'Sections w/o Teacher',
                    value: result.sections.filter((s) => s.teacherId === null).length,
                    highlight: result.sections.filter((s) => s.teacherId === null).length > 0,
                  },
                  {
                    label: 'Sections w/o Period',
                    value: result.sections.filter((s) => s.period === null).length,
                    highlight: result.sections.filter((s) => s.period === null).length > 0,
                  },
                ]}
              />
            </section>

            {/* Student schedules */}
            <section>
              <SectionHeading
                title="Student Schedules"
                count={result.studentSchedules.length}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {result.studentSchedules.map((ss) => (
                  <StudentScheduleCard
                    key={ss.studentId}
                    schedule={ss}
                    courseNameMap={courseNameMap}
                  />
                ))}
              </div>
            </section>

            {/* Teacher schedules */}
            <section>
              <SectionHeading
                title="Teacher Schedules"
                count={result.teacherSchedules.length}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {result.teacherSchedules.map((ts) => (
                  <TeacherScheduleCard
                    key={ts.teacherId}
                    schedule={ts}
                    courseNameMap={courseNameMap}
                  />
                ))}
              </div>
            </section>

            {/* Master schedule / sections table */}
            <section>
              <SectionHeading
                title="Master Schedule"
                count={result.sections.length}
              />
              <SectionTable
                sections={result.sections}
                courseNameMap={courseNameMap}
                teacherNameMap={teacherNameMap}
                studentNameMap={studentNameMap}
              />
            </section>

            {/* Conflicts */}
            <section>
              <SectionHeading
                title="Conflict / Exception Report"
                count={result.conflicts.length}
              />
              <ConflictPanel conflicts={result.conflicts} />
            </section>

            {/* Demo note */}
            <div className="bg-slate-100 border border-slate-200 rounded-xl px-5 py-4 text-sm text-slate-500">
              <strong className="text-slate-600">Demo note:</strong> This is a
              rule-based MVP. Sections are created from demand, teachers are
              assigned by qualification, and periods are allocated to avoid
              conflicts. The next step would be layering in teacher strengths,
              student profiles, and AI-assisted optimization.
            </div>
          </>
        )}

        {/* ── Pre-generation prompt ───────────────────────────────────────── */}
        {!hasGenerated && (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-slate-500 text-sm max-w-md">
              Review the input data above, then click{' '}
              <strong className="text-slate-700">Generate Schedule</strong> to
              run the scheduling engine and populate student schedules, teacher
              assignments, and the master section table.
            </p>
            <button
              onClick={handleGenerate}
              className="mt-2 px-6 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Generate Schedule
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
