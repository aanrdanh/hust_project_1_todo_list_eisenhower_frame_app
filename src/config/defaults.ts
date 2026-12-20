import type { AppState, BlockType, Quadrant } from "../types/domain";

export const STORAGE_KEY = "eisenhower_frame_state_v1";
export const DURATION_CHIPS = [15, 30, 60, 120] as const;
export const DEFAULT_DURATION_BY_QUADRANT:Record<Quadrant | 'inbox',    number> = {
    inbox: 30,
    1: 60,
    2: 60,
    3: 15,
    4: 30
};
export interface QuadrantMeta {
  shortLabel: string;
  label: string;
  subtitle: string;
  badgeClass: string;
  borderClass: string;
  bgClass: string;
};
export interface BlockMeta {
    shortLabel: string;
    label: string;
    subtitle: string;
    badgeClass: string;
    borderClass: string;
    bgClass: string;
}
export const QUADRANT_META:Record<Quadrant, QuadrantMeta> = {
    1: {
        shortLabel: 'Q1',
        label: 'Do First',
        subtitle: 'Urgent & Important',
        badgeClass: 'bg-rose-100 text-rose-700',
        borderClass: 'border-rose-200',
        bgClass: 'bg-rose-50/60',
    },
    2: {
        shortLabel: 'Q2',
        label: 'Schedule',
        subtitle: 'Not Urgent & Important',
        badgeClass: 'bg-blue-100 text-blue-700',
        borderClass: 'border-blue-200',
        bgClass: 'bg-blue-50/60',
    },
    3: {
        shortLabel: 'Q3',
        label: 'Quick',
        subtitle: 'Urgent & Less Important',
        badgeClass: 'bg-amber-100 text-amber-700',
        borderClass: 'border-amber-200',
        bgClass: 'bg-amber-50/60',
    },
    4: {
        shortLabel: 'Q4',
        label: 'Later',
        subtitle: 'Not Urgent & Low Priority',
        badgeClass: 'bg-slate-200 text-slate-700',
        borderClass: 'border-slate-200',
        bgClass: 'bg-slate-50/80',
    },
} 
export const BLOCK_META:Record<BlockType, BlockMeta> = {
    high: {
        shortLabel: 'High',
        label: 'Deep Work',
        subtitle: 'Hard thinking & heavy focus',
        badgeClass: 'bg-violet-100 text-violet-700',
        borderClass: 'border-violet-200',
        bgClass: 'bg-violet-50/60',
    },
    medium: {
        shortLabel: 'Med',
        label: 'Steady',
        subtitle: 'Routine & moderate focus',
        badgeClass: 'bg-teal-100 text-teal-700',
        borderClass: 'border-teal-200',
        bgClass: 'bg-teal-50/60',
    },
    low: {
        shortLabel: 'Low',
        label: 'Light',
        subtitle: 'Admin & low-energy tasks',
        badgeClass: 'bg-sky-100 text-sky-700',
        borderClass: 'border-sky-200',
        bgClass: 'bg-sky-50/60',
    },
    fixed: {
        shortLabel: 'Fixed',
        label: 'Fixed',
        subtitle: 'Class, meeting, or event',
        badgeClass: 'bg-zinc-200 text-zinc-700',
        borderClass: 'border-zinc-300',
        bgClass: 'bg-zinc-50/80',
    },
};
export const TIMELINE_CONFIG = {
    startHour: 6,
    endHour: 23,
    snapMinutes: 15
} as const;
export function createDefaultAppState(): AppState {
    return {
        tasks: [],
        timeBlocks: [],
        meta: {
            dismissedGhosts: {},
            lastReviewedDate: null
        }
    }
};