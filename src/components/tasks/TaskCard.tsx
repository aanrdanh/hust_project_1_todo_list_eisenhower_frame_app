import { useDraggable } from '@dnd-kit/core';
import { Check, Clock, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { QUADRANT_META } from '../../config/defaults';
import { formatDuration, formatShortDeadline } from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';
import type { Task } from '../../types/domain';

interface TaskCardProps {
  task: Task;
  showQuadrantBadge?: boolean;
}

export function TaskCard({ task, showQuadrantBadge = false }: TaskCardProps) {
  const { toggleTaskComplete, updateTask, deleteTask } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    disabled: isEditing,
  });

  const deadlineInfo = task.deadline ? formatShortDeadline(task.deadline) : null;

  function startEdit() {
    setDraftTitle(task.title);
    setIsEditing(true);
  }

  function commitEdit() {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== task.title) {
      updateTask(task.id, { title: trimmed });
    }
    setIsEditing(false);
  }

  function handleEditKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      commitEdit();
    } else if (e.key === 'Escape') {
      setDraftTitle(task.title);
      setIsEditing(false);
    }
  }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`group flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm shadow-2xs transition-all select-none ${
        isDragging
          ? 'opacity-35 ring-1 ring-slate-300'
          : 'hover:border-slate-300 cursor-grab active:cursor-grabbing'
      }`}
    >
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

      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            type="text"
            autoFocus
            value={draftTitle}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleEditKeyDown}
            className="w-full rounded border border-slate-300 bg-white px-1.5 py-0.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
          />
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              onDoubleClick={(e) => {
                e.stopPropagation();
                startEdit();
              }}
              className="text-slate-800 font-medium leading-snug break-words"
            >
              {task.title}
            </span>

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
        )}
      </div>

      {!isEditing && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
        >
          <button
            type="button"
            aria-label="Edit task title"
            onClick={startEdit}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Delete task"
            onClick={() => deleteTask(task.id)}
            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export function TaskCardOverlay({ task }: { task: Task }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-lg ring-2 ring-slate-900/10 max-w-xs">
      <GripVertical className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      <span className="font-medium text-slate-900 truncate">{task.title}</span>
      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 shrink-0">
        {formatDuration(task.estimatedMinutes)}
      </span>
    </div>
  );
}
