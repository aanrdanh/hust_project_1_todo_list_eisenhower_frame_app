import {
  ArchiveX,
  CheckCircle2,
  Clock,
  History,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { QUADRANT_META } from '../../config/defaults';
import { formatDuration } from '../../domain/dateUtils';
import { useApp } from '../../store/AppContext';
import type { Task } from '../../types/domain';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type HistoryTab = 'completed' | 'abandoned';

function formatArchivedTimestamp(iso: string | null): string {
  if(iso) {
    const date = new Date(iso);
    if(!Number.isNaN(date.getTime())) {
      return date.toLocaleString('en-US', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}); 
  }}
  return 'Date unknown';
}

export function HistoryDrawer({ isOpen, onClose }: HistoryDrawerProps) {
  const { state, restoreTask, deleteTask } = useApp();
  const [activeTab, setActiveTab] = useState<HistoryTab>('completed');

  useEffect(() => {
    if(!isOpen) return;
    const keyDown = (event: KeyboardEvent) => {
      if(event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  }, [isOpen, onClose]);

  const completedTasks: Task[] = useMemo(() => {
    const tasks = state.tasks.filter((t) => (t.status === 'completed'));
    return tasks.sort((a,b) => {
      const keyA = a.completedAt ?? '';
      const keyB = b.completedAt ?? '';
      const timecmp = keyA.localeCompare(keyB);
      if(timecmp !== 0) return -timecmp;
      return -a.createdAt.localeCompare(b.createdAt);
    });
  }, [state.tasks]);

  const abandonedTasks: Task[] = useMemo(() => {
    const tasks = state.tasks.filter((t) => (t.status === 'abandoned'));
    return tasks.sort((a,b) => {
      const keyA = a.abandonedAt ?? '';
      const keyB = b.abandonedAt ?? '';
      const timecmp = keyA.localeCompare(keyB);
      if(timecmp !== 0) return -timecmp;
      return -a.createdAt.localeCompare(b.createdAt);
    });
  }, [state.tasks]);

  // Rules of Hooks: conditional early return must stay AFTER all hooks above.
  if (!isOpen) return null;

  const visibleTasks =
    activeTab === 'completed' ? completedTasks : abandonedTasks;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-slate-900/25 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-over panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Task history"
        className="animate-slide-in-right relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200/90 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 shrink-0">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Task History</h2>
              <p className="text-xs text-slate-500">
                Restore archived tasks or permanently delete them
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close history drawer"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200/80 bg-slate-50/70 px-5 py-2.5 shrink-0">
          <div className="grid grid-cols-2 rounded-lg bg-slate-200/65 p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('completed')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                activeTab === 'completed'
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Completed</span>
              <span
                className={`rounded-full px-1.5 py-0.25 text-[10px] tabular-nums ${
                  activeTab === 'completed'
                    ? 'bg-slate-100 text-slate-800'
                    : 'bg-slate-200/80 text-slate-600'
                }`}
              >
                {completedTasks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('abandoned')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                activeTab === 'abandoned'
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-900/5'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArchiveX className="h-3.5 w-3.5" />
              <span>Abandoned</span>
              <span
                className={`rounded-full px-1.5 py-0.25 text-[10px] tabular-nums ${
                  activeTab === 'abandoned'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-200/80 text-slate-600'
                }`}
              >
                {abandonedTasks.length}
              </span>
            </button>
          </div>
        </div>

        {/* Archived Task List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2.5">
          {visibleTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-12 text-center">
              <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                {activeTab === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <ArchiveX className="h-4 w-4" />
                )}
              </div>
              <p className="text-xs font-semibold text-slate-700">
                {activeTab === 'completed'
                  ? 'No completed tasks yet'
                  : 'No abandoned tasks yet'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {activeTab === 'completed'
                  ? 'Tasks you check off will appear here.'
                  : 'Tasks you abandon will appear here so you can restore or delete them.'}
              </p>
            </div>
          ) : (
            visibleTasks.map((task) => {
              const qMeta = task.quadrant ? QUADRANT_META[task.quadrant] : null;
              const archivedIso =
                activeTab === 'completed' ? task.completedAt : task.abandonedAt;

              return (
                <div
                  key={task.id}
                  className="rounded-xl border border-slate-200/85 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 transition-colors duration-150 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-800 leading-snug line-clamp-2 break-words">
                      {task.title}
                    </p>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                        qMeta ? qMeta.badgeClass : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {qMeta ? qMeta.shortLabel : 'Inbox'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                        <Clock className="h-2.5 w-2.5" />
                        {formatDuration(task.estimatedMinutes)}
                      </span>
                      <span className="tabular-nums">
                        {formatArchivedTimestamp(archivedIso)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => restoreTask(task.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore
                      </button>
                      <button
                        type="button"
                        aria-label="Delete task permanently"
                        title="Delete permanently"
                        onClick={() => deleteTask(task.id)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
