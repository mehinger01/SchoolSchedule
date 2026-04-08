type Stat = {
  label: string;
  value: number | string;
  highlight?: boolean;
};

type SummaryCardsProps = {
  stats: Stat[];
};

export default function SummaryCards({ stats }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`rounded-xl border p-4 bg-white shadow-sm ${
            stat.highlight
              ? 'border-amber-300 bg-amber-50'
              : 'border-slate-200'
          }`}
        >
          <div
            className={`text-2xl font-bold ${
              stat.highlight ? 'text-amber-700' : 'text-slate-800'
            }`}
          >
            {stat.value}
          </div>
          <div className="text-xs text-slate-500 mt-1 leading-tight">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}
