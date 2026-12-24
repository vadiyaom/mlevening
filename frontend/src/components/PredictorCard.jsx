import { Clock, Loader2, Sparkles } from 'lucide-react';

const PRESET_HOURS = [2, 4, 6, 8, 10];

export function validateHours(rawValue) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return 'Enter study hours between 0 and 24.';
  }
  const num = Number(rawValue);
  if (!Number.isFinite(num)) {
    return 'Study hours must be a valid number.';
  }
  if (num < 0 || num > 24) {
    return 'Study hours must be between 0 and 24 hours per day.';
  }
  return null;
}

export default function PredictorCard({
  hoursInput,
  onHoursChange,
  onSubmit,
  isLoading,
}) {
  const validationError = validateHours(hoursInput);
  const numericHours = Number(hoursInput);
  const sliderValue = Number.isFinite(numericHours)
    ? Math.min(24, Math.max(0, numericHours))
    : 0;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (validationError || isLoading) return;
    onSubmit(numericHours);
  };

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="study-hours-input"
            className="text-sm font-semibold text-slate-800 flex items-center gap-2"
          >
            <Clock className="w-4 h-4 text-indigo-600" />
            Daily Study Hours
          </label>
          <span className="text-xs font-medium text-slate-500">
            Range: 0 – 24 hrs
          </span>
        </div>

        <div className="relative">
          <input
            id="study-hours-input"
            type="number"
            min="0"
            max="24"
            step="0.1"
            inputMode="decimal"
            value={hoursInput}
            onChange={(e) => onHoursChange(e.target.value)}
            disabled={isLoading}
            placeholder="e.g. 4.5"
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'study-hours-error' : undefined}
            className={`w-full rounded-xl border bg-slate-50/60 px-4 py-3.5 pr-16 text-lg font-semibold tabular-nums text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:opacity-60 ${
              validationError
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          />
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
            hrs
          </span>
        </div>

        {validationError && (
          <p id="study-hours-error" className="mt-1.5 text-xs font-medium text-rose-600">
            {validationError}
          </p>
        )}

        {/* Synced range slider right beneath the numeric input */}
        <div className="mt-4">
          <input
            id="study-hours-slider"
            type="range"
            min="0"
            max="24"
            step="0.5"
            value={sliderValue}
            onChange={(e) => onHoursChange(e.target.value)}
            disabled={isLoading}
            aria-label="Study hours slider"
            className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 accent-indigo-600 disabled:opacity-60"
          />
          <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400 tabular-nums">
            <span>0h</span>
            <span>6h</span>
            <span>12h</span>
            <span>18h</span>
            <span>24h</span>
          </div>
        </div>
      </div>

      {/* Quick-select presets */}
      <div>
        <p className="text-xs font-medium text-slate-500 mb-2">Quick presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESET_HOURS.map((preset) => {
            const isActive = !validationError && numericHours === preset;
            return (
              <button
                key={preset}
                type="button"
                disabled={isLoading}
                onClick={() => onHoursChange(String(preset))}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer disabled:opacity-50 ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700'
                }`}
              >
                {preset} hrs
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={Boolean(validationError) || isLoading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-300 cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Predicting...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Predict Marks
          </>
        )}
      </button>
    </form>
  );
}
