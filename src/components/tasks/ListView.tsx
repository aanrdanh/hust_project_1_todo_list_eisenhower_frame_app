import { CheckSquare } from 'lucide-react';
import type { Task } from '../../types/domain';
import { TaskCard } from './TaskCard';

interface ListViewProps {
  tasks: Task[];
}

export function ListView({ tasks }: ListViewProps) {
  if (tasks.length === 0) {
    return (
      <div className="h-full min-h-[240px] flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/60 p-6 text-center">
        <CheckSquare className="h-7 w-7 text-slate-300 mb-2" />
        <p className="text-sm font-medium text-slate-600">No active tasks yet</p>
        <p className="text-xs text-slate-400 mt-0.5">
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
