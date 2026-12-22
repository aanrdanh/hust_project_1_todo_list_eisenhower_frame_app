import { CalendarClock } from 'lucide-react';
import { DayCalendarView } from './DayCalendarView';

interface CalendarPlaceholderProps {
  view: 'day' | 'week';
  onViewChange: (view: 'day' | 'week') => void;
}

export function CalendarPlaceholder({ view, onViewChange }: CalendarPlaceholderProps) {

  return (
    <div className="flex flex-col h-full min-h-0 bg-white p-4 gap-3">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
          Calendar
        </h2>
        <div className="inline-flex rounded-lg bg-slate-200/65 p-0.5">
          <button
            type="button"
            onClick={() => onViewChange('day')}
            className={`h-7 px-3 text-xs font-semibold rounded-md transition-all duration-150 cursor-pointer ${
              view === 'day'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Day
          </button>
          <button
            type="button"
            onClick={() => onViewChange('week')}
            className={`h-7 px-3 text-xs font-semibold rounded-md transition-all duration-150 cursor-pointer ${
              view === 'week'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Week
          </button>
        </div>
      </div>

      {view === 'day' ? (
        <div className="flex-1 min-h-0">
          <DayCalendarView />
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 px-4 py-3 flex items-start gap-3 shrink-0">
            <div className="h-8 w-8 rounded-xl bg-slate-100 text-slate-600 ring-1 ring-slate-200/80 flex items-center justify-center shrink-0">
              <CalendarClock className="h-4 w-4" />
            </div>
            <div className="text-xs text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-800">
                Week Overview — Post-Demo
              </p>
              <p>
                7-day energy timeline overview is scheduled for post-demo.
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="grid grid-cols-7 h-full min-h-[320px] divide-x divide-slate-100">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <div key={day} className="p-2 text-center">
                  <div className="text-xs font-semibold text-slate-600 pb-2 border-b border-slate-100">
                    {day}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
