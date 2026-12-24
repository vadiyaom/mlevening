import { History, Trash2 } from 'lucide-react';

export default function HistoryTable({ history, onClear }) {
  return (
    <section
      aria-label="Prediction history"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Recent Predictions
          </h2>
          {history.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
              {history.length}
            </span>
          )}
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          No predictions yet in this session. Your recent runs will appear here.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Study Hours</th>
                <th className="py-2.5 px-4">Predicted Marks</th>
                <th className="py-2.5 pl-4 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 pr-4 font-medium text-slate-800 tabular-nums">
                    {item.studyHours} hrs
                  </td>
                  <td className="py-3 px-4 font-semibold text-indigo-600 tabular-nums">
                    {Math.min(100, Math.max(0, item.marks)).toFixed(2)} / 100
                  </td>
                  <td className="py-3 pl-4 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {item.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
