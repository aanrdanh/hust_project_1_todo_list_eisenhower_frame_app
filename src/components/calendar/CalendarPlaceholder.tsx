import { CalendarClock } from 'lucide-react';
import { TIMELINE_CONFIG } from '../../config/defaults';

interface CalendarPlaceholderProps {
  view: 'day' | 'week';
  onViewChange: (view: 'day' | 'week') => void;
}

export function CalendarPlaceholder({ view, onViewChange }: CalendarPlaceholderProps) {
  const hours: number[] = [];
  for (let h = TIMELINE_CONFIG.startHour; h <= TIMELINE_CONFIG.endHour; h++) {
    hours.push(h);
  }

  return (
    <div className="flex flex-col h-full min-h-0 bg-slate-50/70 p-4 gap-3">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
          Calendar
        </h2>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => onViewChange('day')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              view === 'day'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Day
          </button>
          <button
            type="button"
            onClick={() => onViewChange('week')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              view === 'week'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Week
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-start gap-3 shrink-0">
        <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <CalendarClock className="h-4 w-4" />
        </div>
        <div className="text-xs text-slate-600 leading-relaxed">
          <p className="font-semibold text-slate-800">
            {view === 'day' ? 'Day Timeline' : 'Week Overview'} — Ready for Sprint 2
          </p>
          <p>
            Q1–Q4 energy blocks, Fixed commitments, and cross-pane task drag-and-drop connect here next.
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-slate-200 bg-white">
        {view === 'day' ? (
          <div className="divide-y divide-slate-100">
            {hours.map((hour) => (
              <div key={hour} className="flex items-start h-11 px-3 py-1.5 text-xs">
                <span className="w-14 shrink-0 font-mono text-slate-400">
                  {String(hour).padStart(2, '0')}:00
                </span>
                <div className="flex-1 h-full border-l border-slate-100 pl-3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-7 h-full min-h-[320px] divide-x divide-slate-100">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div key={day} className="p-2 text-center">
                <div className="text-xs font-semibold text-slate-600 pb-2 border-b border-slate-100">
                  {day}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
