import type { AppState, Quadrant } from "../types/domain";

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