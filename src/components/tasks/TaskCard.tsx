import { useDraggable } from '@dnd-kit/core';
import {
  ArchiveX,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  GripVertical,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { BLOCK_META, DURATION_CHIPS, QUADRANT_META } from '../../config/defaults';
import {
  formatDuration,
  formatShortDeadline,
  getLocalDateString,
  parseLocalDate,
} from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';
import type { Task, TimeBlock } from '../../types/domain';

interface TaskCardProps {
  task: Task;
  showQuadrantBadge?: boolean;
}

export function TaskCard({ task, showQuadrantBadge = false }: TaskCardProps) {
  const {
    state,
    selectedDate,
    setSelectedDate,
    toggleTaskComplete,
    updateTask,
    deleteTask,
    assignTaskToBlock,
    abandonTask
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftMinutes, setDraftMinutes] = useState(task.estimatedMinutes);
  const [draftDeadline, setDraftDeadline] = useState<string | null>(task.deadline);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    disabled: isEditing || isScheduleOpen,
  });

  const deadlineInfo = task.deadline ? formatShortDeadline(task.deadline) : null;
  const today = getLocalDateString(0);
  const tomorrow = getLocalDateString(1);

  const scheduledBlock: TimeBlock | null = useMemo(() => {
    if(!task.blockId) return null;
    for(const timeBlock of state.timeBlocks) {
      if(timeBlock.id === task.blockId) return timeBlock;
    }
    return null;
  }, [state.timeBlocks, task.blockId]);

  const scheduleBadgeLabel: string | null = useMemo(() => {
    if(!scheduledBlock) return null;
    if(scheduledBlock.date === selectedDate) {
      return scheduledBlock.startTime;
    }
    return `${parseLocalDate(scheduledBlock.date).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})} ${scheduledBlock.startTime}`;
  }, [scheduledBlock, selectedDate]);

  const dayBlocks: TimeBlock[] = useMemo(() => {
    const blocks = state.timeBlocks.filter((b) => (b.date===selectedDate));
    return blocks.sort((a,b) => {
      return a.startTime.localeCompare(b.startTime);
    });
  }, [state.timeBlocks, selectedDate]);

  function startEdit() {
    setDraftTitle(task.title);
    setDraftMinutes(task.estimatedMinutes);
    setDraftDeadline(task.deadline);
    setIsScheduleOpen(false);
    setIsEditing(true);
  }

  function cancelEdit() {
    setIsEditing(false);
  }

  function commitEdit() {
    if(draftTitle.trim() === '') return;
    updateTask(task.id, {
      title: draftTitle.trim(),
      estimatedMinutes: draftMinutes,
      deadline: draftDeadline,
    });
    setIsEditing(false);
  }

  function handleEditKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      commitEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    }
  }

  function handleSeeOnCalendar() {
    if(scheduledBlock) {
      setSelectedDate(scheduledBlock.date);
      setIsScheduleOpen(false);
    }
  }

  function handleAssignBlock(blockId: string) {
    assignTaskToBlock(task.id, blockId);
    setIsScheduleOpen(false);
  }

  function handleUnschedule() {
    assignTaskToBlock(task.id, null);
    setIsScheduleOpen(false);
  }

  if (isEditing) {
    return (
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="rounded-xl border border-slate-300 bg-white p-3 text-xs shadow-sm ring-2 ring-slate-900/5 space-y-2 select-none"
        onKeyDown={handleEditKeyDown}
      >
        <input
          type="text"
          autoFocus
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="Task title"
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none transition-colors"
        />

        <div className="flex flex-wrap items-center gap-1">
          <span className="text-[11px] font-medium text-slate-500 mr-0.5">
            Duration:
          </span>
          {DURATION_CHIPS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              onClick={() => setDraftMinutes(minutes)}
              className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                draftMinutes === minutes
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {formatDuration(minutes)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="text-[11px] font-medium text-slate-500 mr-0.5">
            Due:
          </span>
          <button
            type="button"
            onClick={() => setDraftDeadline(null)}
            className={`rounded px-1.5 py-0.5 text-[11px] font-medium cursor-pointer ${
              draftDeadline === null
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            None
          </button>
          <button
            type="button"
            onClick={() => setDraftDeadline(today)}
            className={`rounded px-1.5 py-0.5 text-[11px] font-medium cursor-pointer ${
              draftDeadline === today
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDraftDeadline(tomorrow)}
            className={`rounded px-1.5 py-0.5 text-[11px] font-medium cursor-pointer ${
              draftDeadline === tomorrow
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tmr
          </button>
          <input
            type="date"
            value={draftDeadline ?? ''}
            onChange={(e) => setDraftDeadline(e.target.value || null)}
            className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-700 focus:border-slate-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={cancelEdit}
            className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={commitEdit}
            className="rounded bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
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
      {...listeners}
      {...attributes}
      className={`group relative rounded-xl border border-slate-200/85 bg-white px-2.5 py-2 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 select-none ${
        isDragging
          ? 'opacity-35 ring-1 ring-inset ring-slate-300'
          : isScheduleOpen
            ? 'border-slate-400 shadow-xs'
            : 'hover:border-slate-300 hover:shadow-[0_2px_6px_rgba(15,23,42,0.06)] cursor-grab active:cursor-grabbing'
      }`}
    >
      <div className="flex items-center gap-2 relative">
        <GripVertical className="h-3.5 w-3.5 text-slate-300 group-hover:text-slate-400 shrink-0" />

        <button
          type="button"
          aria-label="Mark task complete"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => toggleTaskComplete(task.id)}
          className="h-4 w-4 rounded-full border border-slate-300 hover:border-emerald-500 hover:bg-emerald-50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <Check className="h-2.5 w-2.5 text-transparent group-hover:text-emerald-500" />
        </button>

        <span
          onDoubleClick={(e) => {
            e.stopPropagation();
            startEdit();
          }}
          className="flex-1 min-w-0 text-slate-800 font-medium leading-snug line-clamp-2 break-words"
        >
          {task.title}
        </span>

        <div className="flex items-center gap-1 shrink-0">
          {showQuadrantBadge && (
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                task.quadrant
                  ? QUADRANT_META[task.quadrant].badgeClass
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {task.quadrant ? QUADRANT_META[task.quadrant].shortLabel : 'Inbox'}
            </span>
          )}

          {scheduledBlock && scheduleBadgeLabel && (
            <button
              type="button"
              title="See on calendar or reschedule"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setIsScheduleOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums transition-opacity hover:opacity-85 cursor-pointer ${
                BLOCK_META[scheduledBlock.type].badgeClass
              }`}
            >
              <Calendar className="h-2.5 w-2.5 shrink-0" />
              {scheduleBadgeLabel}
            </button>
          )}

          <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
            <Clock className="h-2.5 w-2.5" />
            {formatDuration(task.estimatedMinutes)}
          </span>

          {deadlineInfo && (
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                deadlineInfo.isOverdue
                  ? 'bg-rose-100 text-rose-700'
                  : deadlineInfo.isToday
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              {deadlineInfo.label}
            </span>
          )}
        </div>

        {!isScheduleOpen && (<div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-0.5 rounded-lg bg-white/95 backdrop-blur-xs pl-1 pr-0.5 py-0.5 shadow-sm ring-1 ring-slate-200/90 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto transition-opacity duration-150"
        >
          <button
            type="button"
            aria-label={scheduledBlock ? 'See on calendar or reschedule' : 'Schedule into a time block'}
            title={scheduledBlock ? 'See on calendar or reschedule' : 'Schedule into a block'}
            onClick={() => setIsScheduleOpen((prev) => !prev)}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            {scheduledBlock ? (
              <Calendar className="h-3.5 w-3.5" />
            ) : (
              <CalendarPlus className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            aria-label="Edit task"
            onClick={startEdit}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Abandon task"
            title='Abandon (move to History)'
            onClick={() => abandonTask(task.id)}
            className="rounded p-1 text-slate-400 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
          >
            <ArchiveX className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Delete task"
            onClick={() => deleteTask(task.id)}
            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>)}
      </div>

      {isScheduleOpen && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-700">
              {scheduledBlock ? 'Scheduled Block' : `Schedule on ${selectedDate}`}
            </span>
            <button
              type="button"
              aria-label="Close schedule menu"
              onClick={() => setIsScheduleOpen(false)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {scheduledBlock && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleSeeOnCalendar}
                className="rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white hover:bg-slate-800 cursor-pointer"
              >
                See on Calendar
              </button>
              <button
                type="button"
                onClick={handleUnschedule}
                className="rounded-md border border-rose-200 bg-white px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                Unschedule
              </button>
            </div>
          )}

          <div className="space-y-1 pt-0.5">
            <p className="text-[11px] text-slate-500">
              {scheduledBlock
                ? `Move to a block on ${selectedDate}:`
                : 'Pick a block:'}
            </p>
            {dayBlocks.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">
                No time blocks on {selectedDate} yet.
              </p>
            ) : (
              <div className="flex flex-col gap-1">
                {dayBlocks.map((b) => {
                  const isCurrent = b.id === task.blockId;
                  const bMeta = BLOCK_META[b.type];
                  return (
                    <button
                      key={b.id}
                      type="button"
                      disabled={isCurrent}
                      onClick={() => handleAssignBlock(b.id)}
                      className={`flex items-center justify-between gap-2 rounded-md border px-2 py-1 text-left text-[11px] transition-colors ${
                        isCurrent
                          ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-default'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 cursor-pointer'
                      }`}
                    >
                      <span className="font-mono tabular-nums shrink-0">
                        {b.startTime}–{b.endTime}
                      </span>
                      <span className="truncate flex-1 font-medium">
                        {b.type === 'fixed' && b.title ? b.title : bMeta.label}
                      </span>
                      <span
                        className={`rounded px-1 py-0.25 text-[10px] font-medium shrink-0 ${bMeta.badgeClass}`}
                      >
                        {isCurrent ? 'Current' : bMeta.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function TaskCardOverlay({ task }: { task: Task }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-sm shadow-xl ring-1 ring-slate-900/10 max-w-xs">
      <GripVertical className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      <span className="font-semibold text-slate-900 truncate">{task.title}</span>
      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-slate-600 shrink-0">
        {formatDuration(task.estimatedMinutes)}
      </span>
    </div>
  );
}
