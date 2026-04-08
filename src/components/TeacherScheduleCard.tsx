import type { TeacherSchedule } from '../types';

type Props = {
  schedule: TeacherSchedule;
  courseNameMap: Record<string, string>;
};

export default function TeacherScheduleCard({ schedule, courseNameMap }: Props) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <span className="font-semibold text-slate-800 text-sm">
            {schedule.teacherName}
          </span>
        </div>
        <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full px-2 py-0.5 text-xs font-medium">
          {schedule.assignments.length} section{schedule.assignments.length !== 1 ? 's' : ''}
        </span>
      </div>

      {schedule.assignments.length === 0 ? (
        <div className="px-5 py-3 text-xs text-slate-400">No sections assigned.</div>
      ) : (
        <div className="divide-y divide-slate-50">
          {schedule.assignments.map((a) => (
            <div
              key={a.sectionId}
              className="flex items-center gap-3 px-5 py-2.5 text-sm hover:bg-slate-50"
            >
              <span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                {a.period}
              </span>
              <div className="flex-1 min-w-0">
                <span className="font-medium text-slate-700">{a.courseName}</span>
                <span className="ml-2 text-xs text-slate-400 font-mono">{a.sectionId}</span>
              </div>
              <span className="text-slate-400 text-xs">
                {a.enrollment} student{a.enrollment !== 1 ? 's' : ''}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="px-5 py-2 bg-slate-50 border-t border-slate-100">
        <span className="text-xs text-slate-400">Qualified: </span>
        <span className="text-xs text-slate-500">
          {schedule.qualifiedCourseIds
            .map((id) => courseNameMap[id] ?? id)
            .join(', ')}
        </span>
      </div>
    </div>
  );
}
