export type Quadrant = 1 | 2 | 3 | 4;
export type TaskStatus = 'active' | 'completed' | 'abandoned';
export type BlockType = 'high' | 'medium' | 'low' | 'fixed';

export interface Task {
  id: string;
  title: string;
  quadrant: Quadrant | null;      // null = Unsorted Tray
  estimatedMinutes: number;       // defaulted from config/defaults.ts
  deadline: string | null;        // optional "YYYY-MM-DD" due date
  status: TaskStatus;
  blockId: string | null;         // null = unscheduled; links to TimeBlock.id
  carriedOver: boolean;           // set true via End-of-Day Review
  parentTaskId: string | null;    // links split halves back to original task if split
  createdAt: string;              // ISO timestamp
  completedAt: string | null;     // ISO timestamp
  abandonedAt: string | null;      // ISO timestamp
}

export interface TimeBlock {
  id: string;
  date: string;                   // "YYYY-MM-DD"
  startTime: string;              // "HH:mm"
  endTime: string;                // "HH:mm"
  type: BlockType;                // 'high' | 'medium' | 'low' | 'fixed'
  title: string | null;           // custom label for 'fixed' (e.g. "Linear Alg class")
  sourceBlockId: string | null;   // ID of past block if materialized from a Ghost
}

export interface AppMeta {
  dismissedGhosts: Record<string, string[]>; // { "YYYY-MM-DD": ["pastBlockId", ...] }
  lastReviewedDate: string | null;           // "YYYY-MM-DD"
}

export interface AppState {
    tasks: Task[];
    timeBlocks: TimeBlock[];
    meta: AppMeta;
}