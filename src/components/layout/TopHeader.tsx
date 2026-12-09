import { CalendarDays, Ghost, History, LayoutGrid } from 'lucide-react';
import { formatHeaderDate } from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';

export function TopHeader() {
  const { state } = useApp();
  const archivedCount = state.tasks.filter(
    (t) => t.status === 'completed' || t.status === 'abandoned'
  ).length;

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

      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-medium text-slate-700">
        <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
        <span>Today: {formatHeaderDate()}</span>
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
