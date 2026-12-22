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
  hoverBorderClass: string;
  activeRingClass: string;
  bgClass: string;
};
export interface BlockMeta {
    shortLabel: string;
    label: string;
    subtitle: string;
    badgeClass: string;
    borderClass: string;
    hoverBorderClass: string;
    activeRingClass: string;
    bgClass: string;
}
export const QUADRANT_META:Record<Quadrant, QuadrantMeta> = {
    1: {
        shortLabel: 'Q1',
        label: 'Do First',
        subtitle: 'Urgent & Important',
        badgeClass: 'bg-rose-100/90 text-rose-800',
        borderClass: 'border-rose-200/80',
        hoverBorderClass: 'hover:border-rose-300',
        activeRingClass: 'border-rose-400 ring-2 ring-inset ring-rose-400/60',
        bgClass: 'bg-rose-50/40',
    },
    2: {
        shortLabel: 'Q2',
        label: 'Schedule',
        subtitle: 'Not Urgent & Important',
        badgeClass: 'bg-blue-100/90 text-blue-800',
        borderClass: 'border-blue-200/80',
        hoverBorderClass: 'hover:border-blue-300',
        activeRingClass: 'border-blue-400 ring-2 ring-inset ring-blue-400/60',
        bgClass: 'bg-blue-50/40',
    },
    3: {
        shortLabel: 'Q3',
        label: 'Quick',
        subtitle: 'Urgent & Less Important',
        badgeClass: 'bg-amber-100/90 text-amber-800',
        borderClass: 'border-amber-200/80',
        hoverBorderClass: 'hover:border-amber-300',
        activeRingClass: 'border-amber-400 ring-2 ring-inset ring-amber-400/60',
        bgClass: 'bg-amber-50/40',
    },
    4: {
        shortLabel: 'Q4',
        label: 'Later',
        subtitle: 'Not Urgent & Low Priority',
        badgeClass: 'bg-slate-200/80 text-slate-700',
        borderClass: 'border-slate-200/90',
        hoverBorderClass: 'hover:border-slate-300',
        activeRingClass: 'border-slate-400 ring-2 ring-inset ring-slate-400/60',
        bgClass: 'bg-slate-50/70',
    },
} 
export const BLOCK_META:Record<BlockType, BlockMeta> = {
    high: {
        shortLabel: 'High',
        label: 'Deep Work',
        subtitle: 'Hard thinking & heavy focus',
        badgeClass: 'bg-violet-100/90 text-violet-800',
        borderClass: 'border-violet-200/90',
        hoverBorderClass: 'hover:border-violet-400/90',
        activeRingClass: 'border-violet-400 ring-2 ring-inset ring-violet-500/50',
        bgClass: 'bg-violet-50/65',
    },
    medium: {
        shortLabel: 'Med',
        label: 'Steady',
        subtitle: 'Routine & moderate focus',
        badgeClass: 'bg-teal-100/90 text-teal-800',
        borderClass: 'border-teal-200/90',
        hoverBorderClass: 'hover:border-teal-400/90',
        activeRingClass: 'border-teal-400 ring-2 ring-inset ring-teal-500/50',
        bgClass: 'bg-teal-50/65',
    },
    low: {
        shortLabel: 'Low',
        label: 'Light',
        subtitle: 'Admin & low-energy tasks',
        badgeClass: 'bg-sky-100/90 text-sky-800',
        borderClass: 'border-sky-200/90',
        hoverBorderClass: 'hover:border-sky-400/90',
        activeRingClass: 'border-sky-400 ring-2 ring-inset ring-sky-500/50',
        bgClass: 'bg-sky-50/65',
    },
    fixed: {
        shortLabel: 'Fixed',
        label: 'Fixed',
        subtitle: 'Class, meeting, or event',
        badgeClass: 'bg-zinc-200/85 text-zinc-800',
        borderClass: 'border-zinc-300/85',
        hoverBorderClass: 'hover:border-zinc-400/90',
        activeRingClass: 'border-zinc-400 ring-2 ring-inset ring-zinc-500/50',
        bgClass: 'bg-zinc-100/75',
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