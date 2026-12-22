import { useDroppable } from '@dnd-kit/core';
import { Check, Clock, X } from 'lucide-react';
import type { MouseEvent } from 'react';
import { BLOCK_META, QUADRANT_META } from '../../config/defaults';
import {
  formatDuration,
  getBlockDurationMinutes,
} from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';
import type { BlockType, Task, TimeBlock } from '../../types/domain';

type DensityTier = 'ultra-compact' | 'compact' | 'spacious';

const BLOCK_ACCENT_CLASS: Record<BlockType, string> = {
  high: 'border-l-violet-500',
  medium: 'border-l-teal-500',
  low: 'border-l-sky-500',
  fixed: 'border-l-zinc-500',
};

function getDensityTier(heightPx: number): DensityTier {
  // TODO 1: return 'ultra-compact' when heightPx < 42, 'compact' when heightPx < 88, else 'spacious'.
  if(heightPx < 42) return 'ultra-compact';
  if(heightPx < 88) return 'compact';
  return 'spacious';
}

interface TimeBlockCardProps {
  block: TimeBlock;
  tasks: Task[];
  heightPx: number;
  onInspect: (blockId: string) => void;
}

export function TimeBlockCard({
  block,
  tasks,
  heightPx,
  onInspect,
}: TimeBlockCardProps) {
  const { assignTaskToBlock, toggleTaskComplete } = useApp();

  const { setNodeRef, isOver } = useDroppable({
    id: `block-${block.id}`,
  });

  const meta = BLOCK_META[block.type];
  const density = getDensityTier(heightPx);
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

  function handleCompleteTask(e: MouseEvent, taskId: string) {
    e.stopPropagation();
    toggleTaskComplete(taskId);
  }

  function handleUnscheduleTask(e: MouseEvent, taskId: string) {
    e.stopPropagation();
    assignTaskToBlock(taskId, null);
  }

  const wrapperClass = `group h-full w-full rounded-xl border border-l-[3px] shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-xs transition-all duration-150 cursor-pointer overflow-hidden ${meta.borderClass} ${meta.hoverBorderClass} ${meta.bgClass} ${BLOCK_ACCENT_CLASS[block.type]} ${
    isOver ? `${meta.activeRingClass} shadow-sm` : ''
  }`;

  if (density === 'ultra-compact') {
    return (
      <div
        ref={setNodeRef}
        onClick={() => onInspect(block.id)}
        className={wrapperClass}
      >
        <div className="flex h-full items-center justify-between gap-1.5 px-2 text-[11px]">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate font-semibold text-slate-800">
              {displayLabel}
            </span>
            <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-500">
              {block.startTime}
            </span>
          </div>

          {tasks.length > 0 && (
            <span
              className={`shrink-0 rounded px-1 py-0.25 text-[10px] font-semibold tabular-nums ${
                isOverCapacity
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-white/80 text-slate-600'
              }`}
            >
              {tasks.length}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (density === 'compact') {
    const firstTask = tasks[0] ?? null;
    const extraCount = tasks.length - 1;
    return (
      <div
        ref={setNodeRef}
        onClick={() => onInspect(block.id)}
        className={wrapperClass}
      >
        <div className="flex h-full flex-col justify-between gap-1 px-2.5 py-1.5">
          <div className="flex min-w-0 items-center justify-between gap-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-slate-700">
                {block.startTime}–{block.endTime}
              </span>
              <span className="truncate text-[11px] font-semibold text-slate-800">
                {displayLabel}
              </span>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                isOverCapacity
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-white/80 text-slate-600'
              }`}
            >
              <Clock className="h-2.5 w-2.5 shrink-0" />
              {formatDuration(assignedMinutes)}/{formatDuration(capacityMinutes)}
            </span>
          </div>

          {firstTask ? (
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="min-w-0 flex-1 truncate rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                {firstTask.title}
              </span>
              {extraCount > 0 && (
                <span className="shrink-0 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600">
                  +{extraCount} more
                </span>
              )}
            </div>
          ) : (
            <p
              className={`truncate text-[11px] ${
                isOver ? 'font-medium text-slate-700' : 'text-slate-400'
              }`}
            >
              Drop tasks
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      onClick={() => onInspect(block.id)}
      className={wrapperClass}
    >
      <div className="flex h-full flex-col gap-2 p-2.5">
        <div className="min-w-0 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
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
              {formatDuration(assignedMinutes)} /{' '}
              {formatDuration(capacityMinutes)}
            </span>
          </div>

          {block.type === 'fixed' && block.title && (
            <p className="mt-1 truncate text-sm font-semibold text-slate-900">
              {block.title}
            </p>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5">
          {tasks.length === 0 ? (
            <div
              className={`rounded-lg border border-dashed px-2.5 py-2 text-center text-xs transition-colors ${
                isOver
                  ? 'border-slate-500 bg-white/80 font-medium text-slate-700'
                  : 'border-slate-300/80 text-slate-400'
              }`}
            >
              Drop tasks here
            </div>
          ) : (
            tasks.map((task) => {
              const qMeta = task.quadrant ? QUADRANT_META[task.quadrant] : null;
              return (
                <div key={task.id} className="rounded-lg bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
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
                      onClick={(e) => handleCompleteTask(e, task.id)}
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
                      onClick={(e) => handleUnscheduleTask(e, task.id)}
                      className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-white/80 hover:text-slate-700 cursor-pointer"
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
    </div>
  );
}
