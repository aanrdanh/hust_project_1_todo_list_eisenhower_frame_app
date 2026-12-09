import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { DEFAULT_DURATION_BY_QUADRANT } from '../config/defaults';
import { loadState, saveState } from '../services/storageService';
import type { AppState, Quadrant, Task } from '../types/domain';

export interface AddTaskInput {
  title: string;
  quadrant: Quadrant | null;
  estimatedMinutes?: number;
  deadline?: string | null;
}

export type UpdateTaskPatch = Partial<
  Pick<Task, 'title' | 'quadrant' | 'estimatedMinutes' | 'deadline'>
>;

interface AppContextValue {
  state: AppState;
  addTask: (input: AddTaskInput) => void;
  updateTask: (id: string, patch: UpdateTaskPatch) => void;
  deleteTask: (id: string) => void;
  moveTaskToQuadrant: (id: string, quadrant: Quadrant | null) => void;
  toggleTaskComplete: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  function addTask(input: AddTaskInput) {
    const trimmed = input.title.trim();
    if (!trimmed) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: trimmed,
      quadrant: input.quadrant,
      estimatedMinutes:
        input.estimatedMinutes ??
        DEFAULT_DURATION_BY_QUADRANT[input.quadrant ?? 'inbox'],
      deadline: input.deadline ?? null,
      status: 'active',
      blockId: null,
      carriedOver: false,
      parentTaskId: null,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
    }));
  }

  function updateTask(id: string, patch: UpdateTaskPatch) {
    setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? {...t, ...patch}:t)),
    }))
  }

  function deleteTask(id: string) {
    setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => (t.id !== id))
    }));
  }

  function moveTaskToQuadrant(id: string, quadrant: Quadrant | null) {
    setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? {...t, quadrant: quadrant}:t))
    }));
  }

  function toggleTaskComplete(id: string) {
    setState((prev) => ({
        ...prev,
        // tasks: prev.tasks.map((t) => (t.id === id ? 
        //     t.status === 'completed' ? {...t, status:'active', completedAt:null} : {...t, status:'completed',completedAt: new Date().toISOString()}
        // : t))
        tasks: prev.tasks.map((t) => {
            if(t.id === id) {
                if(t.status === 'completed') {
                    return {
                        ...t,
                        status: 'active',
                        completedAt: null
                    };
                }
                return {
                    ...t,
                    status: 'completed',
                    completedAt: new Date().toISOString()
                };
            }
            return t;
        })
    }))
  }

  return (
    <AppContext.Provider
      value={{
        state,
        addTask,
        updateTask,
        deleteTask,
        moveTaskToQuadrant,
        toggleTaskComplete,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>');
  }
  return ctx;
}