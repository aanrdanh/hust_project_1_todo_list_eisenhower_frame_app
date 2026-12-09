import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useMemo, useState } from 'react';
import { CalendarPlaceholder } from './components/calendar/CalendarPlaceholder';
import { TopHeader } from './components/layout/TopHeader';
import { ListView } from './components/tasks/ListView';
import { MatrixView } from './components/tasks/MatrixView';
import { QuickAddComposer } from './components/tasks/QuickAddComposer';
import { TaskCardOverlay } from './components/tasks/TaskCard';
import { sortTasks } from './domain/taskSort';
import { useApp } from './store/AppContext';

export default function App() {
  const { state, moveTaskToQuadrant } = useApp();
  const [leftView, setLeftView] = useState<'list' | 'matrix'>('matrix');
  const [rightView, setRightView] = useState<'day' | 'week'>('day');
  const [activeDragTaskId, setActiveDragTaskId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const activeSortedTasks = useMemo(
    () =>
      sortTasks(
        state.tasks.filter((t) => t.status === 'active'),
        state.timeBlocks
      ),
    [state.tasks, state.timeBlocks]
  );

  const activeDragTask = activeDragTaskId
    ? state.tasks.find((t) => t.id === activeDragTaskId) ?? null
    : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveDragTaskId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDragTaskId(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = String(active.id);
    const overId = String(over.id);

    if(overId === 'inbox') {
      moveTaskToQuadrant(taskId, null);
    }
    else if(overId.startsWith('quadrant-')) {
      const parsed = Number(overId.slice('quadrant-'.length));
      if(parsed === 1 || parsed === 2 || parsed === 3 || parsed === 4){
        moveTaskToQuadrant(taskId, parsed);
      }
    }

  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 text-slate-900 overflow-hidden">
      <TopHeader />

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          <section className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/40 flex flex-col min-h-0 p-4 gap-3">
            <div className="flex items-center justify-between shrink-0">
              <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Tasks ({activeSortedTasks.length})
              </h2>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setLeftView('list')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    leftView === 'list'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  List
                </button>
                <button
                  type="button"
                  onClick={() => setLeftView('matrix')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    leftView === 'matrix'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Matrix
                </button>
              </div>
            </div>

            <QuickAddComposer />

            <div className="flex-1 min-h-0">
              {leftView === 'matrix' ? (
                <MatrixView tasks={activeSortedTasks} />
              ) : (
                <ListView tasks={activeSortedTasks} />
              )}
            </div>
          </section>

          <section className="lg:col-span-5 flex flex-col min-h-0">
            <CalendarPlaceholder view={rightView} onViewChange={setRightView} />
          </section>
        </main>

        <DragOverlay>
          {activeDragTask ? <TaskCardOverlay task={activeDragTask} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
