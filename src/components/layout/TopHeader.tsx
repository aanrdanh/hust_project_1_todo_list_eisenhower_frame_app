import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Ghost,
  History,
  LayoutGrid,
} from 'lucide-react';
import {
  formatHeaderDate,
  getLocalDateString,
  parseLocalDate,
  shiftDate,
} from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';

export function TopHeader() {
  const { state, selectedDate, setSelectedDate } = useApp();
  const archivedCount = state.tasks.filter(
    (t) => t.status === 'completed' || t.status === 'abandoned'
  ).length;

  const today = getLocalDateString(0);
  const isToday = selectedDate === today;
  const formattedDate = formatHeaderDate(parseLocalDate(selectedDate));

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
        <span
          title="Ghost Calendar arrives in Sprint 3"
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500 select-none"
        >
          <Ghost className="h-3.5 w-3.5" />
          Ghost: Soon
        </span>
        <span
          title="History drawer arrives in Sprint 4"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 select-none"
        >
          <History className="h-3.5 w-3.5 text-slate-500" />
          History ({archivedCount})
        </span>
      </div>
    </header>
  );
}
