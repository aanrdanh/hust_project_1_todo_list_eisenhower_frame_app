import { Check, Clock, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { BLOCK_META, QUADRANT_META } from '../../config/defaults';
import {
  findOverlappingBlock,
  formatDuration,
  getBlockDurationMinutes,
} from '../../domain/dateUtils';
import { generateTimeOptions } from '../../domain/timelineUtils';
import { useApp } from '../../store/AppContext';
import type { BlockType, Task, TimeBlock } from '../../types/domain';

const BLOCK_TYPES: BlockType[] = ['high', 'medium', 'low', 'fixed'];
const START_TIME_OPTIONS = generateTimeOptions(0, 23 * 60 + 45);
const END_TIME_OPTIONS = generateTimeOptions(15, 24 * 60);

function withCurrentOption(options: string[], current: string): string[] {
  if (options.includes(current)) return options;
  return [...options, current].sort((a, b) => a.localeCompare(b));
}

interface BlockInspectorModalProps {
  block: TimeBlock;
  tasks: Task[];
  onClose: () => void;
}

export function BlockInspectorModal({
  block,
  tasks,
  onClose,
}: BlockInspectorModalProps) {
  const {
    state,
    updateTimeBlock,
    deleteTimeBlock,
    assignTaskToBlock,
    toggleTaskComplete,
  } = useApp();

  const [draftStart, setDraftStart] = useState(block.startTime);
  const [draftEnd, setDraftEnd] = useState(block.endTime);
  const [draftType, setDraftType] = useState<BlockType>(block.type);
  const [draftTitle, setDraftTitle] = useState(block.title ?? '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeydown = ((e:KeyboardEvent) => {
      if(e.key === 'Escape') {
        onClose();
      }
    });
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown',handleKeydown);
  }, [onClose]);

  const meta = BLOCK_META[block.type];
  const displayLabel =
    block.type === 'fixed' && block.title ? block.title : meta.label;

  const capacityMinutes = getBlockDurationMinutes(
    block.startTime,
    block.endTime,
  );
  let assignedMinutes = 0;
  for (const task of tasks) {
    if (task.blockId === block.id) {
      assignedMinutes += task.estimatedMinutes;
    }
  }
  const isOverCapacity = assignedMinutes > capacityMinutes;

  const startOptions = withCurrentOption(START_TIME_OPTIONS, draftStart);
  const endOptions = withCurrentOption(END_TIME_OPTIONS, draftEnd);

  function handleSaveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(getBlockDurationMinutes(draftStart, draftEnd) <= 0) {
      setError("End time must be after start time!");
      return;
    }
    if(draftTitle.trim() === '' && draftType === 'fixed') {
      setError("Please add title for fixed block!");
      return;
    }
    const overlapped = findOverlappingBlock(state.timeBlocks, {date: block.date, startTime: draftStart, endTime: draftEnd}, block.id);
    if(overlapped) {
      setError(`Overlaps block ${overlapped.startTime}-${overlapped.endTime} (${overlapped.title ?? BLOCK_META[overlapped.type].label})`)
      return;
    }
    updateTimeBlock(block.id, {startTime: draftStart, endTime: draftEnd, type: draftType, title: draftType === 'fixed' ? draftTitle.trim() : null});
    onClose();
  }

  function handleDeleteBlock() {
    if(tasks.length > 0 && !window.confirm(`Delete this block? ${tasks.length} assigned task(s) will be moved back to the Matrix.`)) return;
    deleteTimeBlock(block.id);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-slate-900/25 backdrop-blur-[2px] transition-opacity"
      />

      {/* Centered Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Inspect and edit time block"
        className="animate-scale-in relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-slate-200/90 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 shrink-0">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
              >
                {meta.label}
              </span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {block.date}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                  isOverCapacity
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Clock className="h-2.5 w-2.5 shrink-0" />
                {formatDuration(assignedMinutes)} /{' '}
                {formatDuration(capacityMinutes)}
              </span>
            </div>
            <h2 className="truncate text-sm font-bold text-slate-900">
              {displayLabel} ·{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-700">
                {block.startTime}–{block.endTime}
              </span>
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close block inspector"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
          {/* Assigned Tasks */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Tasks ({tasks.length})
            </h3>
            {tasks.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3 py-4 text-center text-xs text-slate-400">
                No tasks scheduled in this block yet. Drag tasks from the left
                pane onto this block on the timeline.
              </p>
            ) : (
              <div className="space-y-1.5">
                {tasks.map((task) => {
                  const qMeta = task.quadrant
                    ? QUADRANT_META[task.quadrant]
                    : null;
                  return (
                    <div
                      key={task.id}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                        qMeta
                          ? `${qMeta.borderClass} ${qMeta.bgClass}`
                          : 'border-slate-200/90 bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        aria-label="Mark task complete"
                        onClick={() => toggleTaskComplete(task.id)}
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white/80 transition-colors hover:border-emerald-500 hover:bg-emerald-50 cursor-pointer"
                      >
                        <Check className="h-2.5 w-2.5 text-transparent hover:text-emerald-500" />
                      </button>

                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          qMeta
                            ? qMeta.badgeClass
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {qMeta ? qMeta.shortLabel : 'Inbox'}
                      </span>

                      <span className="min-w-0 flex-1 truncate font-medium text-slate-800">
                        {task.title}
                      </span>

                      <span className="shrink-0 rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {formatDuration(task.estimatedMinutes)}
                      </span>

                      <button
                        type="button"
                        aria-label="Unschedule task"
                        title="Unschedule back to Matrix"
                        onClick={() => assignTaskToBlock(task.id, null)}
                        className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-white/80 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Edit Time Block Form */}
          <section className="border-t border-slate-100 pt-4">
            <h3 className="mb-2.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
              Edit Time Block
            </h3>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="flex flex-wrap items-end gap-2">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="inspector-block-start"
                    className="text-[11px] font-medium text-slate-500"
                  >
                    Start
                  </label>
                  <select
                    id="inspector-block-start"
                    value={draftStart}
                    onChange={(e) => {
                      setDraftStart(e.target.value);
                      setError(null);
                    }}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-800 focus:border-slate-500 focus:outline-none cursor-pointer"
                  >
                    {startOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="pb-1.5 text-xs text-slate-400">to</span>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="inspector-block-end"
                    className="text-[11px] font-medium text-slate-500"
                  >
                    End
                  </label>
                  <select
                    id="inspector-block-end"
                    value={draftEnd}
                    onChange={(e) => {
                      setDraftEnd(e.target.value);
                      setError(null);
                    }}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-800 focus:border-slate-500 focus:outline-none cursor-pointer"
                  >
                    {endOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {BLOCK_TYPES.map((type) => {
                  const typeMeta = BLOCK_META[type];
                  const selected = draftType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setDraftType(type);
                        setError(null);
                      }}
                      className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? `${typeMeta.badgeClass} ${typeMeta.borderClass}`
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {typeMeta.label}
                    </button>
                  );
                })}
              </div>

              {draftType === 'fixed' && (
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => {
                    setDraftTitle(e.target.value);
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

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleDeleteBlock}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Block
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
