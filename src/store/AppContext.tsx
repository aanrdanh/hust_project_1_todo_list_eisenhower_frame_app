import { createContext, useContext, useEffect, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { DEFAULT_DURATION_BY_QUADRANT } from '../config/defaults';
import { loadState, saveState } from '../services/storageService';
import type { AppState, BlockType, Quadrant, Task, TimeBlock } from '../types/domain';
import { findOverlappingBlock, getBlockDurationMinutes, getLocalDateString } from '../domain/dateUtils';

export interface AddTaskInput {
  title: string;
  quadrant: Quadrant | null;
  estimatedMinutes?: number;
  deadline?: string | null;
}
export interface AddTimeBlockInput {
  date: string;
  startTime: string;
  endTime: string;
  type: BlockType;
  title?: string|null;
  sourceBlockId?: string|null;
}

export type UpdateTaskPatch = Partial<
  Pick<Task, 'title' | 'quadrant' | 'estimatedMinutes' | 'deadline'>
>;
export type UpdateTimeBlockPatch = Partial<
  Pick<TimeBlock, 'date'|'startTime'|'endTime'|'title'|'type'>
>;

interface AppContextValue {
  state: AppState;
  selectedDate: string;
  setSelectedDate: Dispatch<SetStateAction<string>>;
  addTask: (input: AddTaskInput) => void;
  updateTask: (id: string, patch: UpdateTaskPatch) => void;
  deleteTask: (id: string) => void;
  moveTaskToQuadrant: (id: string, quadrant: Quadrant | null) => void;
  toggleTaskComplete: (id: string) => void;
  abandonTask: (id: string) => void;
  restoreTask: (id: string) => void;
  addTimeBlock: (input: AddTimeBlockInput) => void;
  updateTimeBlock: (id: string, patch: UpdateTimeBlockPatch) => void;
  deleteTimeBlock: (id: string) => void;
  assignTaskToBlock: (taskId:string , blockId: string|null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateString());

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
      abandonedAt: null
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
        tasks: prev.tasks.map((t) => {
            if(t.id === id) {
                if(t.status === 'completed') {
                    return {
                        ...t,
                        status: 'active',
                        completedAt: null,
                        abandonedAt: null,
                        blockId: null
                    };
                }
                return {
                    ...t,
                    status: 'completed',
                    completedAt: new Date().toISOString(),
                    abandonedAt: null
                };
            }
            return t;
        })
    }))
  }

  function abandonTask(id: string) {
    setState((prev) => (
      {
        ...prev,
        tasks: prev.tasks.map((t) => {
          if(t.id === id) {
            return {
              ...t,
              status: 'abandoned',
              abandonedAt: new Date().toISOString(),
              completedAt: null,
              blockId: null
            }
          }
          return t;
        })
      }
    ));
  }

  function restoreTask(id: string) {
    setState((prev) => (
      {...prev,
        tasks: prev.tasks.map((t) => {
          if(t.id === id) {
            return {
              ...t,
              status: 'active',
              abandonedAt: null,
              completedAt: null,
              blockId: null
            }
          }
          return t;
        })
      }
    ))
  }
  function addTimeBlock(input: AddTimeBlockInput) {
    if(getBlockDurationMinutes(input.startTime, input.endTime)<=0) return;
    if(input.type === 'fixed' && (input.title?.trim() ?? '') === '') return;
    const title = (input.type !== 'fixed')?null:input.title?.trim()??null;
    const newBlock: TimeBlock = {
      id: crypto.randomUUID(),
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      type: input.type,
      title: title,
      sourceBlockId: input.sourceBlockId??null
    }
    setState((prev) => {
      if (findOverlappingBlock(prev.timeBlocks, {date: input.date, startTime: input.startTime, endTime: input.endTime})) return prev;
      return ({
        ...prev,
        timeBlocks: [...prev.timeBlocks, newBlock],
      });
    });
  }
  function updateTimeBlock(id: string, patch: UpdateTimeBlockPatch) {
    setState((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.map((tb) => {
        if(tb.id === id) {
          let updatedBlock = {...tb,...patch};
          if(getBlockDurationMinutes(updatedBlock.startTime, updatedBlock.endTime) > 0) {
            if((updatedBlock.type !== 'fixed' || (updatedBlock.title?.trim() ?? '') !== '') && !findOverlappingBlock(prev.timeBlocks, {date: updatedBlock.date, startTime: updatedBlock.startTime, endTime: updatedBlock.endTime}, id)) {
              const trimmedTitle = updatedBlock.title?.trim() ?? null;
              updatedBlock = {...updatedBlock, title: (updatedBlock.type==='fixed')?trimmedTitle:null};
              return updatedBlock;
            }
          }
        }
        return tb;
      })
    }));
  }
  function deleteTimeBlock(id: string) {
    setState((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.filter((tb) => (tb.id!==id)),
      tasks: prev.tasks.map((t) => (t.blockId === id)? {...t, blockId: null} : t)
    }));
  }
  function assignTaskToBlock(taskId:string , blockId: string|null) {
    setState((prev) => {
      if(blockId !== null && !prev.timeBlocks.some((b) => b.id === blockId)) return prev;
      return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id===taskId)?{...t, blockId: blockId}:t)
        }
      }
    )
  }

  return (
    <AppContext.Provider
      value={{
        state,
        selectedDate,
        setSelectedDate,
        addTask,
        updateTask,
        deleteTask,
        moveTaskToQuadrant,
        toggleTaskComplete,
        abandonTask,
        restoreTask,
        addTimeBlock,
        updateTimeBlock,
        deleteTimeBlock,
        assignTaskToBlock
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