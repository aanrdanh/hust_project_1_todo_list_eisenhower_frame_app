import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent, DragOverEvent} from '@dnd-kit/core';
import { LogOut, RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CalendarPlaceholder } from './components/calendar/CalendarPlaceholder';
import { TopHeader } from './components/layout/TopHeader';
import { ListView } from './components/tasks/ListView';
import { MatrixView } from './components/tasks/MatrixView';
import { QuickAddComposer } from './components/tasks/QuickAddComposer';
import { TaskCardOverlay } from './components/tasks/TaskCard';
import { sortTasks } from './domain/taskSort';
import { useApp } from './store/AppContext';
import { HistoryDrawer } from './components/review/HistoryDrawer';

export default function App() {
  const { state, isDemoMode, moveTaskToQuadrant, assignTaskToBlock, loadDemoData, exitDemoMode } = useApp();
  const [leftView, setLeftView] = useState<'list' | 'matrix'>('matrix');
  const [rightView, setRightView] = useState<'day' | 'week'>('day');
  const [activeDragTaskId, setActiveDragTaskId] = useState<string | null>(null);
  const [showScheduled, setShowScheduled] = useState(false);
  const [isOverBlock, setIsOverBlock] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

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
  
  const scheduledCount = useMemo (
    () => (activeSortedTasks.filter((t) => (t.blockId))).length,
    [activeSortedTasks]
  );
  const visibleLeftTasks = useMemo (
    () => (
      showScheduled?activeSortedTasks:activeSortedTasks.filter((t) => (!t.blockId))
    ), [activeSortedTasks, showScheduled]
  );

  const activeDragTask = activeDragTaskId
    ? state.tasks.find((t) => t.id === activeDragTaskId) ?? null
    : null;

  function handleDragStart(event: DragStartEvent) {
    setIsOverBlock(false);
    setActiveDragTaskId(String(event.active.id));
  }
  function handleDragOver(event: DragOverEvent) {
    setIsOverBlock(Boolean(event.over && String(event.over.id).startsWith('block-')));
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
    else if (overId.startsWith('block-')) {
      const blockId = String(overId.slice('block-'.length));
      assignTaskToBlock(taskId, blockId);
    }

  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 text-slate-900 overflow-hidden">
      <TopHeader onOpenHistory={() => setIsHistoryOpen(true)}/>

      {isDemoMode && (
        <div
          role="status"
          className="shrink-0 border-b border-amber-200 bg-amber-50 px-5 py-1.5 flex items-center justify-between gap-3 text-xs text-amber-900"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span className="truncate">
              <strong className="font-semibold">Demo Mode</strong> — previewing sample data. Your saved tasks are untouched.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadDemoData}
              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2 py-0.5 font-medium text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={exitDemoMode}
              className="inline-flex items-center gap-1 rounded-md bg-amber-900 px-2 py-0.5 font-medium text-white hover:bg-amber-800 transition-colors cursor-pointer"
            >
              <LogOut className="h-3 w-3" />
              Exit Demo
            </button>
          </div>
        </div>
      )}
      
      <HistoryDrawer isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)}/>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
      >
        <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          <section className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/40 flex flex-col min-h-0 p-4 gap-3">
            <div className="flex items-center justify-between shrink-0">
              <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Tasks ({activeSortedTasks.length})
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowScheduled((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium shadow-2xs transition-colors cursor-pointer ${
                    showScheduled
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <span>{showScheduled ? 'Hide scheduled' : 'Scheduled'}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.25 text-[10px] font-semibold tabular-nums ${
                      showScheduled
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {scheduledCount}
                  </span>
                </button>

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
            </div>

            <QuickAddComposer />

            <div className="flex-1 min-h-0">
              {leftView === 'matrix' ? (
                <MatrixView tasks={visibleLeftTasks} />
              ) : (
                <ListView tasks={visibleLeftTasks} />
              )}
            </div>
          </section>

          <section className="lg:col-span-5 flex flex-col min-h-0">
            <CalendarPlaceholder view={rightView} onViewChange={setRightView} />
          </section>
        </main>

        <DragOverlay
          dropAnimation={isOverBlock? null: undefined}>
          {activeDragTask ? <TaskCardOverlay task={activeDragTask} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
