import { CornerDownLeft } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import {
  DEFAULT_DURATION_BY_QUADRANT,
  DURATION_CHIPS,
  QUADRANT_META,
} from '../../config/defaults';
import { formatDuration, getLocalDateString } from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';
import type { Quadrant } from '../../types/domain';

const QUADRANT_CYCLE: readonly (Quadrant | null)[] = [null, 1, 2, 3, 4];

export function QuickAddComposer() {
  const { addTask } = useApp();
  const [title, setTitle] = useState('');
  const [quadrant, setQuadrant] = useState<Quadrant | null>(1);
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(
    DEFAULT_DURATION_BY_QUADRANT[1]
  );
  const [deadline, setDeadline] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const todayStr = getLocalDateString(0);
  const tomorrowStr = getLocalDateString(1);

  function selectQuadrant(next: Quadrant | null) {
    setQuadrant(next);
    setEstimatedMinutes(DEFAULT_DURATION_BY_QUADRANT[next ?? 'inbox']);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    addTask({
      title: trimmed,
      quadrant,
      estimatedMinutes,
      deadline,
    });

    setTitle('');
    setDeadline(null);
    inputRef.current?.focus();
  }

  function handleTitleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const next = (QUADRANT_CYCLE.indexOf(quadrant) + (e.shiftKey?-1:1) + QUADRANT_CYCLE.length) % QUADRANT_CYCLE.length;
      selectQuadrant(QUADRANT_CYCLE[next]);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-2.5 shrink-0"
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleTitleKeyDown}
          placeholder="What needs to get done? (Tab = quadrant, Enter = add)"
          className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          title="Add task (Enter)"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 active:bg-slate-950 transition-colors cursor-pointer shrink-0"
        >
          <span>Add</span>
          <CornerDownLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-slate-400 mr-1">
          Q (Tab):
        </span>
        {QUADRANT_CYCLE.map((q) => {
          const isActive = quadrant === q;
          const label = q === null ? 'Inbox' : QUADRANT_META[q].shortLabel;
          const activeClasses =
            q === null
              ? 'bg-slate-800 text-white border-slate-800'
              : `${QUADRANT_META[q].badgeClass} border-current font-semibold`;

          return (
            <button
              key={label}
              type="button"
              onClick={() => selectQuadrant(q)}
              className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? activeClasses
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-medium text-slate-400 mr-1">
            Est:
          </span>
          {DURATION_CHIPS.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => setEstimatedMinutes(mins)}
              className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                estimatedMinutes === mins
                  ? 'border-slate-800 bg-slate-800 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {formatDuration(mins)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[11px] font-medium text-slate-400 mr-1">
            Due:
          </span>
          <button
            type="button"
            onClick={() => setDeadline(null)}
            className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
              deadline === null
                ? 'border-slate-800 bg-slate-800 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            None
          </button>
          <button
            type="button"
            onClick={() => setDeadline(todayStr)}
            className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
              deadline === todayStr
                ? 'border-slate-800 bg-slate-800 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDeadline(tomorrowStr)}
            className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
              deadline === tomorrowStr
                ? 'border-slate-800 bg-slate-800 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Tmr
          </button>
          <input
            type="date"
            aria-label="Pick deadline date"
            value={deadline ?? ''}
            onChange={(e) => setDeadline(e.target.value || null)}
            className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-xs text-slate-600 focus:border-slate-400 focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
}
