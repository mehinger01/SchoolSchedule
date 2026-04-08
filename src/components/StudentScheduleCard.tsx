import type { StudentSchedule } from '../types';

type Props = {
  schedule: StudentSchedule;
  courseNameMap: Record<string, string>;
};

export default function StudentScheduleCard({ schedule, courseNameMap }: Props) {
  const gradeLabel = `Grade ${schedule.grade}`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <span className="font-semibold text-slate-800 text-sm">
            {schedule.studentName}
          </span>
          <span className="ml-2 text-xs text-slate-400">{gradeLabel}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="bg-green-50 text-green-700 border border-green-200 rounded-full px-2 py-0.5 font-medium">
            {schedule.assignments.length} placed
          </span>
          {schedule.unplacedCourseIds.length > 0 && (
            <span className="bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5 font-medium">
              {schedule.unplacedCourseIds.length} unplaced
            </span>
          )}
        </div>
      </div>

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
            </div>
            <span className="text-slate-400 text-xs truncate max-w-[140px]">
              {a.teacherName}
            </span>
          </div>
        ))}

        {schedule.unplacedCourseIds.map((cid) => (
          <div
            key={cid}
            className="flex items-center gap-3 px-5 py-2.5 text-sm bg-amber-50"
          >
            <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-500 text-xs font-bold flex items-center justify-center flex-shrink-0">
              —
            </span>
            <div className="flex-1">
              <span className="text-amber-700 font-medium">
                {courseNameMap[cid] ?? cid}
              </span>
            </div>
            <span className="text-amber-500 text-xs font-medium">Unplaced</span>
          </div>
        ))}

        {schedule.assignments.length === 0 && schedule.unplacedCourseIds.length === 0 && (
          <div className="px-5 py-3 text-xs text-slate-400">No course requests.</div>
        )}
      </div>
    </div>
  );
}
