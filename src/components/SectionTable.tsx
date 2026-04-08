import type { Section } from '../types';

type Props = {
  sections: Section[];
  courseNameMap: Record<string, string>;
  teacherNameMap: Record<string, string>;
  studentNameMap: Record<string, string>;
};

export default function SectionTable({
  sections,
  courseNameMap,
  teacherNameMap,
  studentNameMap,
}: Props) {
  const sorted = [...sections].sort((a, b) => {
    const pa = a.period ?? 999;
    const pb = b.period ?? 999;
    return pa !== pb ? pa - pb : a.id.localeCompare(b.id);
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wide">
              <th className="text-left px-5 py-3 font-semibold">Section</th>
              <th className="text-left px-5 py-3 font-semibold">Course</th>
              <th className="text-left px-5 py-3 font-semibold">Teacher</th>
              <th className="text-left px-5 py-3 font-semibold">Period</th>
              <th className="text-left px-5 py-3 font-semibold">Enrollment</th>
              <th className="text-left px-5 py-3 font-semibold">Students</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((sec) => (
              <tr key={sec.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-mono text-xs text-slate-400">
                  {sec.id}
                </td>
                <td className="px-5 py-3 font-medium text-slate-700 whitespace-nowrap">
                  {courseNameMap[sec.courseId] ?? sec.courseId}
                </td>
                <td className="px-5 py-3 text-slate-600 whitespace-nowrap">
                  {sec.teacherId
                    ? (teacherNameMap[sec.teacherId] ?? sec.teacherId)
                    : <span className="text-amber-500 font-medium">Unassigned</span>}
                </td>
                <td className="px-5 py-3">
                  {sec.period !== null ? (
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold">
                      {sec.period}
                    </span>
                  ) : (
                    <span className="text-amber-500 font-medium text-xs">TBD</span>
                  )}
                </td>
                <td className="px-5 py-3 text-slate-600">
                  {sec.studentIds.length}
                </td>
                <td className="px-5 py-3 text-slate-400 text-xs max-w-xs truncate">
                  {sec.studentIds
                    .map((id) => studentNameMap[id] ?? id)
                    .join(', ') || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
