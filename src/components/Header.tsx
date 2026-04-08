type HeaderProps = {
  onGenerate: () => void;
  onReset: () => void;
  hasGenerated: boolean;
  isGenerating: boolean;
};

export default function Header({
  onGenerate,
  onReset,
  hasGenerated,
  isGenerating,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold tracking-widest text-slate-400 uppercase">
              District Scheduling Prototype
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 leading-tight">
            School Schedule Builder
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Rule-based scheduling engine — takes student requests, teacher
            qualifications, and constraints to produce draft schedules.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {hasGenerated && (
            <button
              onClick={onReset}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Reset Demo
            </button>
          )}
          <button
            onClick={onGenerate}
            disabled={isGenerating}
            className="px-5 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            {isGenerating ? 'Generating…' : 'Generate Schedule'}
          </button>
        </div>
      </div>
    </header>
  );
}
