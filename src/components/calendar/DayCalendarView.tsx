import { CalendarPlus, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { BLOCK_META } from '../../config/defaults';
import {
  findOverlappingBlock,
  getBlockDurationMinutes,
} from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';
import type { BlockType, Task, TimeBlock } from '../../types/domain';
import { TimeBlockCard } from './TimeBlockCard';

const BLOCK_TYPES: BlockType[] = ['high', 'medium', 'low', 'fixed'];

export function DayCalendarView() {
  const { state, selectedDate, addTimeBlock } = useApp();

  const [isAdding, setIsAdding] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [type, setType] = useState<BlockType>('high');
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const dayBlocks: TimeBlock[] = useMemo(() => {
    const todayBlocks = state.timeBlocks.filter((b) => (b.date === selectedDate));
    return [...todayBlocks].sort((a,b) => {
      const timecmp = a.startTime.localeCompare(b.startTime);
      if(timecmp === 0) {
        return (a.endTime.localeCompare(b.endTime));
      }
      return timecmp;
    });
  }, [state.timeBlocks, selectedDate]);

  const tasksByBlock: Map<string, Task[]> = useMemo(() => {
    const map = new Map<string, Task[]> ();
    for(const task of state.tasks) {
      const blockId = task.blockId ?? null;
      if(!blockId || task.status !== 'active') continue;
      const prevTasks = map.get(blockId);
      if(prevTasks) prevTasks.push(task);
      else map.set(blockId, [task]);
    }
    return map;
  }, [state.tasks]);

  function openForm() {
    setError(null);
    setIsAdding(true);
  }

  function closeForm() {
    setError(null);
    setTitle('');
    setIsAdding(false);
  }

  function handleAddBlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(getBlockDurationMinutes(startTime, endTime) <= 0) {
      setError ("End time must be after start time!");
      return;
    }
    if(type === 'fixed' && title.trim() === '') {
      setError("Fixed blocks must have their own title!");
      return;
    }
    const overlapped = findOverlappingBlock(state.timeBlocks, {date: selectedDate, startTime: startTime, endTime: endTime});
    if(overlapped) {
      setError(`Overlaps with block ${overlapped.startTime}-${overlapped.endTime} (${overlapped.title ?? BLOCK_META[overlapped.type].label})`);
      return;
    }
    addTimeBlock({
      date: selectedDate,
      startTime: startTime,
      endTime: endTime,
      type: type,
      title: (type === 'fixed')? title.trim():null,
    });
    setError(null);
    setTitle("");
  }

  return (
    <div className="flex flex-col h-full min-h-0 gap-3">
      {isAdding ? (
        <form
          onSubmit={handleAddBlock}
          className="rounded-xl border border-slate-300 bg-white p-3 shadow-xs space-y-2.5 shrink-0"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              New Time Block
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {selectedDate}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="time"
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                setError(null);
              }}
              className="rounded-md border border-slate-200 px-2 py-1 text-xs font-mono text-slate-800 focus:border-slate-500 focus:outline-none"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                setError(null);
              }}
              className="rounded-md border border-slate-200 px-2 py-1 text-xs font-mono text-slate-800 focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BLOCK_TYPES.map((blockType) => {
              const meta = BLOCK_META[blockType];
              const selected = type === blockType;
              return (
                <button
                  key={blockType}
                  type="button"
                  onClick={() => {
                    setType(blockType);
                    setError(null);
                  }}
                  className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? `${meta.badgeClass} ${meta.borderClass}`
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          {type === 'fixed' && (
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder="Event title (e.g., Linear Algebra)"
              className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none"
            />
          )}

          {error && (
            <p className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
            >
              Add Block
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={openForm}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Time Block
        </button>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
        {dayBlocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center">
            <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mb-2.5">
              <CalendarPlus className="h-4 w-4" />
            </div>
            <p className="text-xs font-semibold text-slate-700">
              No time blocks for {selectedDate}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Add a Deep Work, Steady, Light, or Fixed block to start scheduling.
            </p>
          </div>
        ) : (
          dayBlocks.map((block) => (
            <TimeBlockCard
              key={block.id}
              block={block}
              tasks={tasksByBlock.get(block.id) ?? []}
            />
          ))
        )}
      </div>
    </div>
  );
}
