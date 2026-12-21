import { useDroppable } from '@dnd-kit/core';
import { Check, Clock, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { BLOCK_META, QUADRANT_META } from '../../config/defaults';
import {
  findOverlappingBlock,
  formatDuration,
  getBlockDurationMinutes,
} from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';
import type { BlockType, Task, TimeBlock } from '../../types/domain';

const BLOCK_TYPES: BlockType[] = ['high', 'medium', 'low', 'fixed'];

interface TimeBlockCardProps {
  block: TimeBlock;
  tasks: Task[];
}

export function TimeBlockCard({ block, tasks }: TimeBlockCardProps) {
  const {
    state,
    updateTimeBlock,
    deleteTimeBlock,
    assignTaskToBlock,
    toggleTaskComplete,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [draftStart, setDraftStart] = useState(block.startTime);
  const [draftEnd, setDraftEnd] = useState(block.endTime);
  const [draftType, setDraftType] = useState<BlockType>(block.type);
  const [draftTitle, setDraftTitle] = useState(block.title ?? '');
  const [error, setError] = useState<string | null>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: `block-${block.id}`,
    disabled: isEditing,
  });

  const meta = BLOCK_META[block.type];

  const capacityMinutes = getBlockDurationMinutes(block.startTime, block.endTime);
  let assignedMinutes = 0;
  for(const task of tasks) {
    if(task.blockId === block.id) {
      assignedMinutes += task.estimatedMinutes;
    }
  }
  const isOverCapacity = assignedMinutes > capacityMinutes;

  function startEdit() {
    setDraftStart(block.startTime);
    setDraftEnd(block.endTime);
    setDraftType(block.type);
    setDraftTitle(block.title ?? '');
    setError(null);
    setIsEditing(true);
  }

  function cancelEdit() {
    setError(null);
    setIsEditing(false);
  }

  function handleSaveEdit() {
    if(getBlockDurationMinutes(draftStart, draftEnd) <= 0) {
      setError("End time must be after start time!");
      return;
    }
    if(draftTitle.trim() === '' && draftType === 'fixed') {
      setError("Fixed blocks must have their own titles!");
      return;
    }
    const overlapped = findOverlappingBlock(state.timeBlocks, {date: block.date, startTime: draftStart, endTime: draftEnd}, block.id);
    if(overlapped) {
      setError(`Overlaps with block ${overlapped.startTime}-${overlapped.endTime} (${overlapped.title ?? BLOCK_META[overlapped.type].label})`);
      return;
    }
    updateTimeBlock(block.id, {startTime: draftStart, endTime: draftEnd, type: draftType, title: (draftType==='fixed')?draftTitle.trim():null});
    setError(null);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <div className="rounded-xl border border-slate-300 bg-white p-3 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2">
          <input
            type="time"
            value={draftStart}
            onChange={(e) => {
              setDraftStart(e.target.value);
              setError(null);
            }}
            className="rounded-md border border-slate-200 px-2 py-1 text-xs font-mono text-slate-800 focus:border-slate-500 focus:outline-none"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="time"
            value={draftEnd}
            onChange={(e) => {
              setDraftEnd(e.target.value);
              setError(null);
            }}
            className="rounded-md border border-slate-200 px-2 py-1 text-xs font-mono text-slate-800 focus:border-slate-500 focus:outline-none"
          />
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

        <div className="flex items-center justify-end gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={cancelEdit}
            className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveEdit}
            className="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      className={`group rounded-xl border p-3 transition-all ${meta.borderClass} ${meta.bgClass} ${
        isOver ? 'ring-2 ring-slate-900/25 shadow-sm' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
              {block.startTime} – {block.endTime}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                isOverCapacity
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-white/80 text-slate-600'
              }`}
            >
              <Clock className="h-2.5 w-2.5 shrink-0" />
              {formatDuration(assignedMinutes)} / {formatDuration(capacityMinutes)}
            </span>
          </div>

          {block.type === 'fixed' && block.title && (
            <p className="mt-1 truncate text-sm font-semibold text-slate-900">
              {block.title}
            </p>
          )}
        </div>

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            type="button"
            aria-label="Edit time block"
            onClick={startEdit}
            className="rounded p-1 text-slate-500 hover:bg-white/80 hover:text-slate-900 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Delete time block"
            onClick={() => deleteTimeBlock(block.id)}
            className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 space-y-1.5">
        {tasks.length === 0 ? (
          <div
            className={`rounded-lg border border-dashed px-2.5 py-2 text-center text-xs transition-colors ${
              isOver
                ? 'border-slate-500 bg-white/80 text-slate-700 font-medium'
                : 'border-slate-300/80 text-slate-400'
            }`}
          >
            Drop tasks here
          </div>
        ) : (
          tasks.map((task) => {
            const qMeta = task.quadrant ? QUADRANT_META[task.quadrant] : null;
            return (
              <div
                key={task.id}
                className="rounded-lg bg-white shadow-2xs"
              >
                <div
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                    qMeta
                      ? `${qMeta.borderClass} ${qMeta.bgClass}`
                      : 'border-slate-200/90 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    aria-label="Mark task complete"
                    onClick={() => toggleTaskComplete(task.id)}
                    className="h-4 w-4 rounded-full border border-slate-300 bg-white/80 hover:border-emerald-500 hover:bg-emerald-50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <Check className="h-2.5 w-2.5 text-transparent hover:text-emerald-500" />
                  </button>

                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                      qMeta ? qMeta.badgeClass : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {qMeta ? qMeta.shortLabel : 'Inbox'}
                  </span>

                  <span className="flex-1 min-w-0 truncate font-medium text-slate-800">
                    {task.title}
                  </span>

                  <span className="rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 shrink-0">
                    {formatDuration(task.estimatedMinutes)}
                  </span>

                  <button
                    type="button"
                    aria-label="Unschedule task"
                    title="Unschedule back to Matrix"
                    onClick={() => assignTaskToBlock(task.id, null)}
                    className="rounded p-0.5 text-slate-400 hover:bg-white/80 hover:text-slate-700 shrink-0 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
