import { useDroppable } from '@dnd-kit/core';
import { Inbox } from 'lucide-react';
import type { Task } from '../../types/domain';
import { TaskCard } from './TaskCard';

interface UnsortedTrayProps {
  tasks: Task[];
}

export function UnsortedTray({ tasks }: UnsortedTrayProps) {
  const { setNodeRef, isOver } = useDroppable({ id: 'inbox' });

  return (
    <section
      ref={setNodeRef}
      className={`rounded-xl border p-2.5 transition-colors shrink-0 ${
        isOver
          ? 'border-slate-500 bg-slate-100 ring-2 ring-inset ring-slate-400/40'
          : 'border-dashed border-slate-300 bg-slate-50/80'
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Inbox className="h-3.5 w-3.5 text-slate-500" />
          <span>Unsorted Tray (Inbox)</span>
          <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
            {tasks.length}
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          Drag into Q1–Q4 to prioritize
        </span>
      </div>

      {tasks.length === 0 ? (
        <p className="text-xs text-slate-400 py-1">
          Tasks added as Inbox appear here.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </section>
  );
}
