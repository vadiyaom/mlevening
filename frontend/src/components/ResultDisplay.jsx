import { Award, Loader2, Server, TrendingUp } from 'lucide-react';

function getInsightBadge(score) {
  if (score >= 85) {
    return {
      label: 'Strong performance expected',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      barColor: 'bg-emerald-500',
      ringColor: 'text-emerald-600',
    };
  }
  if (score >= 70) {
    return {
      label: 'Great pace!',
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      barColor: 'bg-indigo-600',
      ringColor: 'text-indigo-600',
    };
  }
  if (score >= 50) {
    return {
      label: 'Steady progress',
      classes: 'bg-sky-50 text-sky-700 border-sky-200',
      barColor: 'bg-sky-500',
      ringColor: 'text-sky-600',
    };
  }
  return {
    label: 'Keep pushing!',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    barColor: 'bg-amber-500',
    ringColor: 'text-amber-500',
  };
}

export default function ResultDisplay({ result, isLoading, isWakingUp }) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-6 text-center transition-all">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
          {isWakingUp ? (
            <Server className="h-5 w-5 animate-pulse" />
          ) : (
            <Loader2 className="h-5 w-5 animate-spin" />
          )}
        </div>
        <p className="text-sm font-semibold text-slate-900">
          {isWakingUp
            ? 'Waking up prediction server... please wait'
            : 'Calculating predicted marks...'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {isWakingUp
            ? 'Free-tier Render services can take 30–50 seconds on a cold start.'
            : 'Sending your study hours to the ML model.'}
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
        <TrendingUp className="mx-auto h-6 w-6 text-slate-400 mb-2" />
        <p className="text-sm font-medium text-slate-700">
          Ready to estimate your exam marks
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Adjust study hours above and click <span className="font-semibold">Predict Marks</span>.
        </p>
      </div>
    );
  }

  const rawMarks = result.marks;
  const displayMarks = Math.min(100, Math.max(0, rawMarks));
  const wasClamped = rawMarks < 0 || rawMarks > 100;
  const badge = getInsightBadge(displayMarks);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (displayMarks / 100) * circumference;

  return (
    <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 p-5 sm:p-6 transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Predicted Score
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
            >
              <Award className="w-3.5 h-3.5" />
              {badge.label}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 tabular-nums">
              {displayMarks.toFixed(2)}
            </span>
            <span className="text-base font-semibold text-slate-400">/ 100</span>
          </div>

          <p className="text-xs text-slate-600">
            Based on <span className="font-semibold text-slate-800">{result.studyHours}</span>{' '}
            {result.studyHours === 1 ? 'study hour' : 'study hours'}.
            {wasClamped && (
              <span className="ml-1 text-slate-500">
                (Linear model raw output: {rawMarks.toFixed(2)}, visually capped to 0–100)
              </span>
            )}
          </p>
        </div>

        {/* Circular gauge */}
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center self-center sm:self-auto">
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-slate-200"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              className={`${badge.ringColor} transition-all duration-700 ease-out`}
            />
          </svg>
          <span className="absolute text-sm font-bold text-slate-800 tabular-nums">
            {Math.round(displayMarks)}%
          </span>
        </div>
      </div>

      {/* Linear progress bar */}
      <div className="mt-5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className={`h-full rounded-full ${badge.barColor} transition-all duration-700 ease-out`}
            style={{ width: `${displayMarks}%` }}
            role="progressbar"
            aria-valuenow={Number(displayMarks.toFixed(2))}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>
    </div>
  );
}
