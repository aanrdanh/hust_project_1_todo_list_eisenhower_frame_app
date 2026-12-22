import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutGrid,
  LogOut,
  RotateCcw,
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
    <header className="h-14 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs px-5 flex items-center justify-between shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs ring-1 ring-slate-900/10">
          <LayoutGrid className="h-4 w-4" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-sm font-bold tracking-tight text-slate-900">
            Eisenhower Frame
          </span>
          <span className="hidden md:inline text-[10px] font-medium tracking-wide text-slate-400 mt-0.5">
            Priority × Energy
          </span>
        </div>
      </div>

      <div className="flex items-center rounded-full bg-slate-100/85 ring-1 ring-slate-200/80 p-0.5 text-xs font-medium text-slate-700">
        <button
          type="button"
          aria-label="Previous day"
          onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
          className="h-7 w-7 flex items-center justify-center rounded-full text-slate-500 hover:bg-white hover:text-slate-900 hover:shadow-2xs transition-all duration-150 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          title={isToday ? 'Viewing today' : 'Jump back to today'}
          onClick={() => setSelectedDate(getLocalDateString(0))}
          className="inline-flex h-7 w-44 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 tabular-nums font-semibold text-slate-800 hover:bg-white hover:shadow-2xs transition-all duration-150 cursor-pointer"
        >
          {isToday && (
            <span className="h-1.5 w-1.5 rounded-full bg-slate-900 shrink-0" aria-hidden="true" />
          )}
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{isToday ? `Today: ${formattedDate}` : formattedDate}</span>
        </button>

        <button
          type="button"
          aria-label="Next day"
          onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
          className="h-7 w-7 flex items-center justify-center rounded-full text-slate-500 hover:bg-white hover:text-slate-900 hover:shadow-2xs transition-all duration-150 cursor-pointer"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {isDemoMode ? (
          <div
            role="status"
            title="Previewing sample data — your saved tasks are untouched"
            className="animate-fade-in inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 pl-2.5 pr-1 text-xs text-white shadow-xs ring-1 ring-slate-900/10"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" aria-hidden="true" />
            <span className="font-semibold tracking-tight pr-1">Demo</span>
            <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={loadDemoData}
              title="Reset demo data"
              className="inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
            <button
              type="button"
              onClick={exitDemoMode}
              title="Exit Demo Mode and return to your saved tasks"
              className="inline-flex h-6 items-center gap-1 rounded-md bg-white/15 px-2 text-[11px] font-semibold text-white hover:bg-white/25 transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="h-3 w-3" />
              Exit
            </button>
          </div>
        ) : (
          <button
            type="button"
            title="Preview realistic sample data without modifying your saved tasks"
            onClick={loadDemoData}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold select-none transition-all duration-150 cursor-pointer ${
              isEmpty
                ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800 shadow-2xs'
                : 'border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Demo
          </button>
        )}

        <button
          type="button"
          title="History drawer"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-3 text-xs font-semibold text-slate-600 select-none hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 transition-all duration-150 cursor-pointer"
          onClick={onOpenHistory}
        >
          <History className="h-3.5 w-3.5 text-slate-400" />
          <span>History</span>
          <span className="rounded-full bg-slate-100 px-1.5 py-0.25 text-[10px] font-semibold tabular-nums text-slate-700">
            {archivedCount}
          </span>
        </button>
      </div>
    </header>
  );
}
