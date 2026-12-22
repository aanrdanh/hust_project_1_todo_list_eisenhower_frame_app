import { Minus, Plus } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { BLOCK_META } from '../../config/defaults';
import {
  findOverlappingBlock,
  getBlockDurationMinutes,
  getLocalDateString,
} from '../../domain/dateUtils';
import {
  TIMELINE_END_HOUR,
  TIMELINE_START_HOUR,
  ZOOM_LEVELS,
  formatMinutesToHHMM,
  generateTimeOptions,
  getBlockGeometry,
  getCurrentTimeOffsetPx,
  getInitialScrollTopPx,
  getPrefillRangeForHour,
  getTimelineHeightPx,
} from '../../domain/timelineUtils';
import { useApp } from '../../store/AppContext';
import type { BlockType, Task, TimeBlock } from '../../types/domain';
import { BlockInspectorModal } from './BlockInspectorModal';
import { TimeBlockCard } from './TimeBlockCard';

const BLOCK_TYPES: BlockType[] = ['high', 'medium', 'low', 'fixed'];
const HOURS = Array.from(
  { length: TIMELINE_END_HOUR - TIMELINE_START_HOUR },
  (_, i) => TIMELINE_START_HOUR + i,
);
const START_TIME_OPTIONS = generateTimeOptions(0, 23 * 60 + 45);
const END_TIME_OPTIONS = generateTimeOptions(15, 24 * 60);

export function DayCalendarView() {
  const { state, selectedDate, addTimeBlock } = useApp();

  const [isAdding, setIsAdding] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [type, setType] = useState<BlockType>('high');
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [inspectedBlockId, setInspectedBlockId] = useState<string | null>(null);

  const inspectedBlock = useMemo<TimeBlock | null>(() => {
    for(const block of state.timeBlocks) {
      if(block.id === inspectedBlockId) {
        return block;
      }
    }
    return null;
  }, [inspectedBlockId, state.timeBlocks]);

  const [zoomIndex, setZoomIndex] = useState(1);
  const hourHeightPx = ZOOM_LEVELS[zoomIndex];
  const canZoomOut = zoomIndex > 0;
  const canZoomIn = zoomIndex < ZOOM_LEVELS.length - 1;
  const timelineHeightPx = getTimelineHeightPx(hourHeightPx);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollDateRef = useRef<string|null>(null);
  const pendingZoomRef = useRef<{ prevHourHeightPx: number; scrollTop: number } | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  function handleZoomOut() {
    if (!canZoomOut) return;
    if (scrollContainerRef.current) {
      pendingZoomRef.current = {
        prevHourHeightPx: hourHeightPx,
        scrollTop: scrollContainerRef.current.scrollTop,
      };
    }
    setZoomIndex((prev) => Math.max(0, prev - 1));
  }

  function handleZoomIn() {
    if (!canZoomIn) return;
    if (scrollContainerRef.current) {
      pendingZoomRef.current = {
        prevHourHeightPx: hourHeightPx,
        scrollTop: scrollContainerRef.current.scrollTop,
      };
    }
    setZoomIndex((prev) => Math.min(ZOOM_LEVELS.length - 1, prev + 1));
  }

  useLayoutEffect(() => {
    const pending = pendingZoomRef.current;
    if (!pending || pending.prevHourHeightPx === hourHeightPx) return;
    pendingZoomRef.current = null;

    const el = scrollContainerRef.current;
    if (!el) return;

    const ratio = hourHeightPx / pending.prevHourHeightPx;
    const nextScrollTop =
      (pending.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2;
    el.scrollTop = Math.max(0, nextScrollTop);
  }, [hourHeightPx]);


  const dayBlocks: TimeBlock[] = useMemo(() => {
    const todayBlocks = state.timeBlocks.filter((b) => b.date === selectedDate);
    return [...todayBlocks].sort((a, b) => {
      const timecmp = a.startTime.localeCompare(b.startTime);
      if (timecmp === 0) {
        return a.endTime.localeCompare(b.endTime);
      }
      return timecmp;
    });
  }, [state.timeBlocks, selectedDate]);

  const tasksByBlock: Map<string, Task[]> = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of state.tasks) {
      const blockId = task.blockId ?? null;
      if (!blockId || task.status !== 'active') continue;
      const prevTasks = map.get(blockId);
      if (prevTasks) prevTasks.push(task);
      else map.set(blockId, [task]);
    }
    return map;
  }, [state.tasks]);

  useEffect(() => {
    if(lastScrollDateRef.current === selectedDate) return;
    if(scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = getInitialScrollTopPx(dayBlocks, hourHeightPx);
      lastScrollDateRef.current = selectedDate;
    }
  }, [selectedDate, dayBlocks, hourHeightPx]);

  const [now, setNow] = useState(new Date());
  
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  const isToday = selectedDate === getLocalDateString(0);
  const nowOffsetPx = isToday ? getCurrentTimeOffsetPx(now, hourHeightPx) : null;
  

  function openForm() {
    setError(null);
    setIsAdding(true);
  }

  useEffect(() => {
    if (!isAdding) return;
    if (type === 'fixed') {
      titleInputRef.current?.focus();
    } else if (
      formRef.current &&
      !formRef.current.contains(document.activeElement)
    ) {
      formRef.current.focus();
    }
  }, [isAdding, type]);

  function handleFormKeyDown(e: KeyboardEvent<HTMLFormElement>) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeForm();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const idx = BLOCK_TYPES.indexOf(type);
      const delta = e.shiftKey ? -1 : 1;
      const next = BLOCK_TYPES[(idx + delta + BLOCK_TYPES.length) % BLOCK_TYPES.length];
      setType(next);
      setError(null);
      return;
    }
    if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  function closeForm() {
    setError(null);
    setTitle('');
    setIsAdding(false);
  }

  function handleSlotClick(hour: number) {
    const prefill = getPrefillRangeForHour(hour);
    setStartTime(prefill.startTime);
    setEndTime(prefill.endTime);
    openForm();
  }

  function handleAddBlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (getBlockDurationMinutes(startTime, endTime) <= 0) {
      setError('End time must be after start time!');
      return;
    }
    if (type === 'fixed' && title.trim() === '') {
      setError('Fixed blocks must have their own title!');
      return;
    }
    const overlapped = findOverlappingBlock(state.timeBlocks, {
      date: selectedDate,
      startTime: startTime,
      endTime: endTime,
    });
    if (overlapped) {
      setError(
        `Overlaps with block ${overlapped.startTime}-${overlapped.endTime} (${overlapped.title ?? BLOCK_META[overlapped.type].label})`,
      );
      return;
    }
    addTimeBlock({
      date: selectedDate,
      startTime: startTime,
      endTime: endTime,
      type: type,
      title: type === 'fixed' ? title.trim() : null,
    });
    closeForm();
  }

  return (
    <div className="flex flex-col h-full min-h-0 gap-3">
      {/* Top Action Bar: Add Time Block + Zoom Controls */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={openForm}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all duration-150 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Time Block
        </button>

        <div className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100/90 ring-1 ring-slate-200/80 p-0.5">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={handleZoomOut}
            disabled={!canZoomOut}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-all duration-150 hover:bg-white hover:text-slate-900 hover:shadow-2xs disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[3.25rem] text-center font-mono text-[11px] font-semibold tabular-nums text-slate-700">
            {Math.round((hourHeightPx / 96) * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={handleZoomIn}
            disabled={!canZoomIn}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-all duration-150 hover:bg-white hover:text-slate-900 hover:shadow-2xs disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Collapsible New Time Block Form */}
      {isAdding && (
        <form
          ref={formRef}
          tabIndex={-1}
          onSubmit={handleAddBlock}
          onKeyDown={handleFormKeyDown}
          className="animate-scale-in rounded-2xl border border-slate-300 bg-white p-3.5 shadow-sm ring-2 ring-slate-900/5 space-y-2.5 shrink-0 focus:outline-none"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-bold text-slate-800 shrink-0">
                New Time Block
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-slate-400 truncate">
                <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.25 font-mono text-[9px] font-semibold text-slate-500">Tab</kbd>
                <span>type</span>
                <span>·</span>
                <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.25 font-mono text-[9px] font-semibold text-slate-500">Enter</kbd>
                <span>add</span>
                <span>·</span>
                <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.25 font-mono text-[9px] font-semibold text-slate-500">Esc</kbd>
                <span>close</span>
              </span>
            </div>
            <span className="font-mono text-[11px] font-medium tabular-nums text-slate-400 shrink-0">
              {selectedDate}
            </span>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="new-block-start"
                className="text-[11px] font-medium text-slate-500"
              >
                Start
              </label>
              <select
                id="new-block-start"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setError(null);
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-800 focus:border-slate-500 focus:outline-none cursor-pointer"
              >
                {START_TIME_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <span className="pb-1.5 text-xs text-slate-400">to</span>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="new-block-end"
                className="text-[11px] font-medium text-slate-500"
              >
                End
              </label>
              <select
                id="new-block-end"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setError(null);
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-800 focus:border-slate-500 focus:outline-none cursor-pointer"
              >
                {END_TIME_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BLOCK_TYPES.map((blockType) => {
              const meta = BLOCK_META[blockType];
              const selected = type === blockType;
              return (
                <button
                  key={blockType}
                  type="button"
                  onClick={() => {
                    setType(blockType);
                    setError(null);
                  }}
                  className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? `${meta.badgeClass} ${meta.borderClass}`
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          {type === 'fixed' && (
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder="Event title (e.g., Linear Algebra)"
              className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none"
            />
          )}

          {error && (
            <p className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
            >
              Add Block
            </button>
          </div>
        </form>
      )}

      {/* Scrollable 24-Hour Timeline */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      >
        <div className="flex relative" style={{ height: timelineHeightPx }}>
          {/* Left Hour Ruler */}
          <div className="w-14 shrink-0 border-r border-slate-100 bg-slate-50/70 relative select-none">
            {HOURS.map((hour) => (
              <span
                key={hour}
                style={{ top: hour === 0 ? 2 : hour * hourHeightPx }}
                className={`absolute right-2 font-mono text-[10px] font-medium tabular-nums text-slate-400 ${
                  hour === 0 ? '' : '-translate-y-1/2'
                }`}
              >
                {formatMinutesToHHMM(hour * 60)}
              </span>
            ))}
          </div>

          {/* Right Grid Canvas */}
          <div className="flex-1 relative">
            {/* Clickable Hour Rows */}
            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: hourHeightPx }}
                onClick={() => handleSlotClick(hour)}
                className="relative border-b border-slate-100 hover:bg-slate-50/90 transition-colors duration-150 cursor-pointer"
              >
                <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-slate-100" />
              </div>
            ))}

            {/* Positioned Time Blocks Layer */}
            <div className="pointer-events-none absolute inset-0">
              {dayBlocks.map((block) => {
                const { topPx, heightPx } = getBlockGeometry(
                  block.startTime,
                  block.endTime,
                  hourHeightPx,
                );
                return (
                  <div
                    key={block.id}
                    style={{ top: topPx, height: heightPx }}
                    onClick={(e) => e.stopPropagation()}
                    className="pointer-events-auto absolute left-1 right-1 overflow-hidden rounded-lg"
                  >
                    <TimeBlockCard
                      block={block}
                      tasks={tasksByBlock.get(block.id) ?? []}
                      heightPx={heightPx}
                      onInspect={setInspectedBlockId}
                    />
                  </div>
                );
              })}
            </div>

            {/* Live Today Current-Time Indicator */}
            {nowOffsetPx !== null && (
              <div
                style={{ top: nowOffsetPx }}
                className="pointer-events-none absolute inset-x-0 z-20 -translate-y-1/2 flex items-center"
              >
                <span className="h-2.5 w-2.5 -ml-1.5 rounded-full bg-rose-500 ring-2 ring-rose-500/20" />
                <div className="h-[2px] flex-1 bg-rose-500/90" />
              </div>
            )}
          </div>
        </div>
      </div>

      {inspectedBlock && (
        <BlockInspectorModal
          key={inspectedBlock.id}
          block={inspectedBlock}
          tasks={tasksByBlock.get(inspectedBlock.id) ?? []}
          onClose={() => setInspectedBlockId(null)}
        />
      )}
    </div>
  );
}
