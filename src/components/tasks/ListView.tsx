import { CheckSquare } from 'lucide-react';
import type { Task } from '../../types/domain';
import { TaskCard } from './TaskCard';

interface ListViewProps {
  tasks: Task[];
}

export function ListView({ tasks }: ListViewProps) {
  if (tasks.length === 0) {
    return (
      <div className="h-full min-h-[240px] flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/80 shadow-2xs p-6 text-center">
        <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
          <CheckSquare className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-slate-700">No active tasks yet</p>
        <p className="text-xs text-slate-400 mt-1">
          Type above, press Tab to pick a quadrant, and hit Enter.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto space-y-1.5 pr-1">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} showQuadrantBadge />
      ))}
    </div>
  );
}
