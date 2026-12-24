import { useEffect, useState } from 'react';
import { AlertCircle, GraduationCap, X } from 'lucide-react';
import PredictorCard from './components/PredictorCard';
import ResultDisplay from './components/ResultDisplay';
import HistoryTable from './components/HistoryTable';
import { predictMarks } from './services/api';

const HISTORY_STORAGE_KEY = 'study_marks_prediction_history';
const MAX_HISTORY_ITEMS = 15;

function loadStoredHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [hoursInput, setHoursInput] = useState('4');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState(loadStoredHistory);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota or private-browsing write failures
    }
  }, [history]);

  const handlePredict = async (numericHours) => {
    setError(null);
    setIsLoading(true);
    setIsWakingUp(false);

    try {
      const prediction = await predictMarks(numericHours, {
        onSlowWakeup: setIsWakingUp,
      });
      setResult(prediction);

      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        studyHours: prediction.studyHours,
        marks: prediction.marks,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };

      setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_ITEMS));
    } catch (err) {
      setError(err?.message || 'Unable to fetch prediction. Please try again.');
    } finally {
      setIsLoading(false);
      setIsWakingUp(false);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-x-hidden">
      {/* Soft academic ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-indigo-50/80 via-blue-50/30 to-transparent"
      />

      <main className="relative mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14 space-y-6">
        {/* Hero / Header */}
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-2xs">
            <GraduationCap className="w-3.5 h-3.5" />
            Linear Regression · Live ML Model
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Study Hours to Marks Predictor
          </h1>
          <p className="mx-auto max-w-lg text-sm sm:text-base text-slate-600">
            Estimate expected exam marks from daily study hours, powered by a live
            Machine Learning regression model.
          </p>
        </header>

        {/* Inline error alert banner */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800 shadow-2xs"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div className="flex-1 leading-relaxed">{error}</div>
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
              className="rounded-md p-1 text-rose-500 hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main Prediction Card */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <PredictorCard
            hoursInput={hoursInput}
            onHoursChange={setHoursInput}
            onSubmit={handlePredict}
            isLoading={isLoading}
          />

          <div className="border-t border-slate-100 pt-6">
            <ResultDisplay
              result={result}
              isLoading={isLoading}
              isWakingUp={isWakingUp}
            />
          </div>
        </section>

        {/* Session Prediction History */}
        <HistoryTable history={history} onClear={handleClearHistory} />
      </main>
    </div>
  );
}
