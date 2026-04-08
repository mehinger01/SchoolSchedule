import { useState } from 'react';
import type { Student, Teacher, Course } from '../types';
import { TOTAL_PERIODS } from '../data';

type InputSummaryProps = {
  students: Student[];
  teachers: Teacher[];
  courses: Course[];
};

function CollapsibleSection({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-700 text-sm">{title}</span>
          <span className="bg-slate-100 text-slate-500 text-xs font-medium px-2 py-0.5 rounded-full">
            {count}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && <div className="border-t border-slate-100">{children}</div>}
    </div>
  );
}

export default function InputSummary({ students, teachers, courses }: InputSummaryProps) {
  const deptGroups = courses.reduce<Record<string, Course[]>>((acc, c) => {
    (acc[c.department] ??= []).push(c);
    return acc;
  }, {});

  return (
    <section>
      <h2 className="text-base font-semibold text-slate-700 mb-3">
        Input Data
      </h2>

      {/* Stat row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          { label: 'Students', value: students.length },
          { label: 'Teachers', value: teachers.length },
          { label: 'Courses', value: courses.length },
          { label: 'Periods', value: TOTAL_PERIODS },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm"
          >
            <div className="text-xl font-bold text-slate-800">{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {/* Students */}
        <CollapsibleSection title="Students" count={students.length}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs">
                  <th className="text-left px-5 py-2 font-medium">Name</th>
                  <th className="text-left px-5 py-2 font-medium">Grade</th>
                  <th className="text-left px-5 py-2 font-medium">Requested Courses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-2.5 text-slate-700 font-medium whitespace-nowrap">
                      {s.name}
                    </td>
                    <td className="px-5 py-2.5 text-slate-500">{s.grade}</td>
                    <td className="px-5 py-2.5 text-slate-500 text-xs">
                      {s.requestedCourseIds.join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CollapsibleSection>

        {/* Teachers */}
        <CollapsibleSection title="Teachers" count={teachers.length}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs">
                  <th className="text-left px-5 py-2 font-medium">Name</th>
                  <th className="text-left px-5 py-2 font-medium">Max Sections</th>
                  <th className="text-left px-5 py-2 font-medium">Qualified Courses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-5 py-2.5 text-slate-700 font-medium whitespace-nowrap">
                      {t.name}
                    </td>
                    <td className="px-5 py-2.5 text-slate-500">{t.maxSections}</td>
                    <td className="px-5 py-2.5 text-slate-500 text-xs">
                      {t.qualifiedCourseIds.join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CollapsibleSection>

        {/* Courses */}
        <CollapsibleSection title="Courses" count={courses.length}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs">
                  <th className="text-left px-5 py-2 font-medium">ID</th>
                  <th className="text-left px-5 py-2 font-medium">Name</th>
                  <th className="text-left px-5 py-2 font-medium">Department</th>
                  <th className="text-left px-5 py-2 font-medium">Max Enrollment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.entries(deptGroups).map(([dept, dCourses]) =>
                  dCourses.map((c, i) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-5 py-2.5 text-slate-400 font-mono text-xs whitespace-nowrap">
                        {c.id}
                      </td>
                      <td className="px-5 py-2.5 text-slate-700 font-medium whitespace-nowrap">
                        {c.name}
                      </td>
                      <td className="px-5 py-2.5 text-slate-500">
                        {i === 0 ? dept : ''}
                      </td>
                      <td className="px-5 py-2.5 text-slate-500">{c.maxEnrollment}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </CollapsibleSection>
      </div>
    </section>
  );
}
