"use client";

import { useMemo, useState } from "react";
import type { ApiMeeting } from "../lib/api";
import { useTranslations } from "../lib/i18n";

type MeetingCalendarMonthProps = {
  meetings: ApiMeeting[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
};

function toDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function getLocalTodayKey(): string {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function getInitialMonth(meetings: ApiMeeting[]): { year: number; month: number } {
  const now = new Date();
  const todayKey = getLocalTodayKey();
  // Prefer the month of the earliest upcoming scheduled meeting, or fall back to today
  const upcoming = meetings
    .filter((m) => m.status === "scheduled" && m.scheduled_date >= todayKey)
    .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));
  const candidate = upcoming[0]?.scheduled_date ?? meetings[0]?.scheduled_date;
  if (candidate && /^\d{4}-\d{2}-\d{2}$/.test(candidate)) {
    const [y, m] = candidate.split("-").map(Number);
    if (!Number.isNaN(y) && !Number.isNaN(m) && m >= 1 && m <= 12) {
      return { year: y, month: m - 1 };
    }
  }
  return { year: now.getFullYear(), month: now.getMonth() };
}

export default function MeetingCalendarMonth({
  meetings,
  selectedDate,
  onSelectDate,
}: MeetingCalendarMonthProps) {
  const { t } = useTranslations();
  const todayKey = getLocalTodayKey();

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() =>
    getInitialMonth(meetings),
  );

  const meetingsByDate = useMemo(() => {
    const map = new Map<string, ApiMeeting[]>();
    for (const mtg of meetings) {
      const key = mtg.scheduled_date.slice(0, 10);
      const list = map.get(key) ?? [];
      list.push(mtg);
      map.set(key, list);
    }
    return map;
  }, [meetings]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewMonth.year, viewMonth.month, 1);
    const startWeekday = firstOfMonth.getDay(); // 0 (Sun) – 6 (Sat)
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();

    const cells: Array<{ day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < startWeekday; i += 1) {
      cells.push({ day: null, dateKey: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({
        day,
        dateKey: toDateKey(viewMonth.year, viewMonth.month, day),
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, dateKey: null });
    }
    return cells;
  }, [viewMonth.year, viewMonth.month]);

  function handlePrevMonth() {
    setViewMonth((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 },
    );
  }

  function handleNextMonth() {
    setViewMonth((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 },
    );
  }

  function handleJumpToday() {
    const now = new Date();
    setViewMonth({ year: now.getFullYear(), month: now.getMonth() });
    onSelectDate(null);
  }

  const monthTitle = `${t.meetings.monthNames[viewMonth.month] ?? ""} ${viewMonth.year}`;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-black text-white sm:text-xl">
            {monthTitle}
          </h2>
          <p className="mt-0.5 text-xs text-gray-300">
            {t.meetings.selectDateHint}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label={t.common.previous}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-gray-200 transition hover:bg-white/15"
          >
            ← {t.common.previous}
          </button>
          <button
            type="button"
            onClick={handleJumpToday}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-gray-200 transition hover:bg-white/15"
          >
            {t.common.today}
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label={t.common.next}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-gray-200 transition hover:bg-white/15"
          >
            {t.common.next} →
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-gray-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          {t.meetings.scheduled}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {t.meetings.completed}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          {t.meetings.cancelled}
        </span>
      </div>

      {/* Weekday headers */}
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] font-black uppercase tracking-wider text-gray-400">
        {t.meetings.weekdaysShort.map((weekday) => (
          <div key={weekday} className="py-1">
            {weekday}
          </div>
        ))}
      </div>

      {/* Calendar days */}
      <div className="mt-1 grid grid-cols-7 gap-1.5">
        {calendarCells.map((cell, index) => {
          if (!cell.day || !cell.dateKey) {
            return (
              <div
                key={`empty-${index}`}
                className="min-h-[60px] rounded-xl bg-white/[0.02] sm:min-h-[72px]"
                aria-hidden="true"
              />
            );
          }

          const dayMeetings = meetingsByDate.get(cell.dateKey) ?? [];
          const hasMeetings = dayMeetings.length > 0;
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedDate;

          const scheduledCount = dayMeetings.filter(
            (m) => m.status === "scheduled",
          ).length;
          const completedCount = dayMeetings.filter(
            (m) => m.status === "completed",
          ).length;
          const cancelledCount = dayMeetings.filter(
            (m) => m.status === "cancelled",
          ).length;

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() =>
                onSelectDate(isSelected ? null : cell.dateKey)
              }
              aria-pressed={isSelected}
              aria-label={`${cell.dateKey}${hasMeetings ? `, ${dayMeetings.length}` : ""}`}
              className={`flex min-h-[60px] flex-col justify-between rounded-xl border p-1.5 text-left transition sm:min-h-[72px] sm:p-2 ${
                isSelected
                  ? "border-red-400 bg-red-500/20 ring-2 ring-[#E22227]/35"
                  : hasMeetings
                    ? "border-white/15 bg-white/[0.08] hover:border-red-400/60"
                    : "border-white/10 bg-black/25 hover:bg-white/[0.06]"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-black tabular-nums ${
                    isToday
                      ? "bg-[#E22227] text-white"
                      : isSelected
                        ? "text-red-200"
                        : "text-gray-200"
                  }`}
                >
                  {cell.day}
                </span>

                {hasMeetings && (
                  <span className="rounded-md bg-red-500/25 px-1.5 py-0.5 text-[10px] font-black text-red-200 tabular-nums">
                    {dayMeetings.length}
                  </span>
                )}
              </div>

              {hasMeetings && (
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  {scheduledCount > 0 && (
                    <span
                      className="h-2 w-2 rounded-full bg-amber-500"
                      title={`${scheduledCount} ${t.meetings.scheduled}`}
                    />
                  )}
                  {completedCount > 0 && (
                    <span
                      className="h-2 w-2 rounded-full bg-emerald-500"
                      title={`${completedCount} ${t.meetings.completed}`}
                    />
                  )}
                  {cancelledCount > 0 && (
                    <span
                      className="h-2 w-2 rounded-full bg-red-500"
                      title={`${cancelledCount} ${t.meetings.cancelled}`}
                    />
                  )}
                  <span className="hidden truncate text-[10px] font-semibold text-gray-300 sm:inline">
                    {dayMeetings[0].scheduled_time.slice(0, 5)}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
