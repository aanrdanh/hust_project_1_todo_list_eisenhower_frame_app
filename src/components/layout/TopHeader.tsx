import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutGrid,
  LogOut,
  Sparkles,
} from 'lucide-react';
import {
  formatHeaderDate,
  getLocalDateString,
  parseLocalDate,
  shiftDate,
} from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';

interface TopHeaderProps {
  onOpenHistory: () => void;
}

export function TopHeader( { onOpenHistory }:TopHeaderProps) {
  const { state, selectedDate, isDemoMode, setSelectedDate, loadDemoData, exitDemoMode } = useApp();
  const archivedCount = state.tasks.filter(
    (t) => t.status === 'completed' || t.status === 'abandoned'
  ).length;

  const today = getLocalDateString(0);
  const isToday = selectedDate === today;
  const formattedDate = formatHeaderDate(parseLocalDate(selectedDate));
  const isEmpty = ((state.tasks.length === 0) && (state.timeBlocks.length === 0));

  return (
    <header className="h-14 border-b border-slate-200 bg-white px-5 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
          <LayoutGrid className="h-4 w-4" />
        </div>
        <span className="text-sm font-bold tracking-wider text-slate-900 uppercase">
          Eisenhower Frame
        </span>
      </div>

      <div className="flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium text-slate-700">
        <button
          type="button"
          aria-label="Previous day"
          onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
          className="rounded-full p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          title={isToday ? 'Viewing today' : 'Jump back to today'}
          onClick={() => setSelectedDate(getLocalDateString(0))}
          className="inline-flex w-44 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 tabular-nums hover:bg-slate-200/70 transition-colors cursor-pointer"
        >
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          <span>{isToday ? `Today: ${formattedDate}` : formattedDate}</span>
        </button>

        <button
          type="button"
          aria-label="Next day"
          onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
          className="rounded-full p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {isDemoMode ? (
          <button
            type="button"
            title="Exit Demo Mode and return to your saved tasks"
            onClick={exitDemoMode}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 select-none hover:bg-amber-100 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Exit Demo
          </button>
        ) : (
          <button
            type="button"
            title="Preview realistic sample data without modifying your saved tasks"
            onClick={loadDemoData}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium select-none transition-colors cursor-pointer ${
              isEmpty
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700 hover:border-indigo-400 hover:bg-indigo-100'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Demo
          </button>
        )}

        <button
          type="button"
          title="History drawer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 select-none hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          onClick={onOpenHistory}
        >
          <History className="h-3.5 w-3.5 text-slate-500" />
          History ({archivedCount})
        </button>
      </div>
    </header>
  );
}
