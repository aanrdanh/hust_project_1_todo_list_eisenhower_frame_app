import { useDroppable } from '@dnd-kit/core';
import { QUADRANT_META } from '../../config/defaults';
import type { Quadrant, Task } from '../../types/domain';
import { TaskCard } from './TaskCard';
import { UnsortedTray } from './UnsortedTray';

interface MatrixViewProps {
  tasks: Task[];
}

const QUADRANTS: readonly Quadrant[] = [1, 2, 3, 4];

function QuadrantColumn({
  quadrant,
  tasks,
}: {
  quadrant: Quadrant;
  tasks: Task[];
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `quadrant-${quadrant}`,
  });
  const meta = QUADRANT_META[quadrant];

  return (
    <section
      ref={setNodeRef}
      className={`flex flex-col min-h-[160px] md:min-h-0 rounded-2xl border p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-all duration-150 ${meta.bgClass} ${meta.borderClass} ${meta.hoverBorderClass} ${
        isOver ? `${meta.activeRingClass} brightness-[0.99]` : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-900/5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`rounded-lg px-2 py-0.5 text-[11px] font-bold tracking-tight shrink-0 ${meta.badgeClass}`}
          >
            {meta.shortLabel}
          </span>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-800 truncate leading-tight">
              {meta.label}
            </h3>
            <p className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">
              {meta.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/90 border border-slate-200/80 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-700 shadow-2xs shrink-0">
          {tasks.length}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5">
        {tasks.length === 0 ? (
          <div className="h-full min-h-[72px] flex items-center justify-center rounded-xl border border-dashed border-slate-300/70 bg-white/40 text-xs font-medium text-slate-400">
            Drop tasks here
          </div>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </section>
  );
}

export function MatrixView({ tasks }: MatrixViewProps) {
  const unsortedTasks = tasks.filter((t) => t.quadrant === null);

  return (
    <div className="flex flex-col h-full min-h-0 gap-3">
      <UnsortedTray tasks={unsortedTasks} />

      <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-2 gap-3 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
        {QUADRANTS.map((q) => (
          <QuadrantColumn
            key={q}
            quadrant={q}
            tasks={tasks.filter((t) => t.quadrant === q)}
          />
        ))}
      </div>
    </div>
  );
}
