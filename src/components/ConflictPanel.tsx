import type { ConflictItem } from '../types';

type Props = {
  conflicts: ConflictItem[];
};

const typeLabels: Record<string, string> = {
  unplaced_request: 'Unplaced Request',
  no_teacher:       'No Teacher',
  no_period:        'No Period',
  teacher_overload: 'Teacher Overload',
  period_conflict:  'Period Conflict',
};

const typeColors: Record<string, string> = {
  unplaced_request: 'bg-amber-50 border-amber-200 text-amber-700',
  no_teacher:       'bg-red-50 border-red-200 text-red-700',
  no_period:        'bg-red-50 border-red-200 text-red-700',
  teacher_overload: 'bg-orange-50 border-orange-200 text-orange-700',
  period_conflict:  'bg-yellow-50 border-yellow-200 text-yellow-700',
};

const badgeColors: Record<string, string> = {
  unplaced_request: 'bg-amber-100 text-amber-700',
  no_teacher:       'bg-red-100 text-red-700',
  no_period:        'bg-red-100 text-red-700',
  teacher_overload: 'bg-orange-100 text-orange-700',
  period_conflict:  'bg-yellow-100 text-yellow-700',
};

export default function ConflictPanel({ conflicts }: Props) {
  if (conflicts.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 flex items-center gap-3">
        <span className="text-green-600 text-lg">✓</span>
        <span className="text-green-700 font-medium text-sm">
          No conflicts detected in this run.
        </span>
      </div>
    );
  }

  // Group by type
  const groups = conflicts.reduce<Record<string, ConflictItem[]>>((acc, c) => {
    (acc[c.type] ??= []).push(c);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-3">
      {Object.entries(groups).map(([type, items]) => (
        <div
          key={type}
          className={`border rounded-xl overflow-hidden ${typeColors[type] ?? 'bg-slate-50 border-slate-200 text-slate-700'}`}
        >
          <div className="flex items-center gap-2 px-5 py-3 border-b border-current border-opacity-20">
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeColors[type] ?? 'bg-slate-100 text-slate-600'}`}
            >
              {typeLabels[type] ?? type}
            </span>
            <span className="text-xs opacity-70">{items.length} issue{items.length !== 1 ? 's' : ''}</span>
          </div>
          <ul className="divide-y divide-current divide-opacity-10">
            {items.map((item, i) => (
              <li key={i} className="px-5 py-2.5 text-sm opacity-90">
                {item.message}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
