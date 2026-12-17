import React, { useEffect, useMemo, useState } from "react";
import { Calendar } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  addMonths,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Plus,
} from "lucide-react";

const STATUS_COLOR_MAP: Record<string, string> = {
  "1": "#fbbf24", // Pending
  "2": "#10b981", // Accepted / Assigned
  "3": "#ef4444", // Rejected / Cancelled
  "4": "#3b82f6", // In Progress
  "5": "#f59e0b", // Quote Requested / Hold
  "6": "#22c55e", // Completed
  "7": "#9ca3af", // Draft / Closed
  "8": "#6366f1", // Scheduled
  "9": "#111827", // Charcoal
  InProgress: "#3b82f6",
  Completed: "#10b981",
  Pending: "#f59e0b",
};

/** Returns hex background color matching job status across all dashboards and schedulers. */
export function getScheduleEventColor(event: any): string {
  const key = String(event?.statusId ?? event?.status ?? "");
  return STATUS_COLOR_MAP[key] ?? "#6b7280";
}

function toValidDate(value: unknown): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value as string | number);
  return Number.isNaN(d.getTime()) ? null : d;
}

function eventOverlapsDay(event: any, day: Date): boolean {
  const start = toValidDate(event?.start);
  if (!start) return false;
  const end = toValidDate(event?.end) ?? start;
  const dayStart = startOfDay(day).getTime();
  const dayEnd = endOfDay(day).getTime();
  const evStart = startOfDay(start).getTime();
  const evEnd = endOfDay(end).getTime();
  return evStart <= dayEnd && evEnd >= dayStart;
}

function formatEventTimeSpan(event: any): string {
  const start = toValidDate(event?.start);
  const end = toValidDate(event?.end);
  if (!start) return "Scheduled";
  if (!end || isSameDay(start, end)) {
    const startStr = format(start, "hh:mm a");
    const endStr = end ? format(end, "hh:mm a") : "";
    if (!end || startStr === endStr) return format(start, "dd MMM • hh:mm a");
    return `${startStr} – ${endStr}`;
  }
  return `${format(start, "dd MMM")} – ${format(end, "dd MMM")}`;
}

export interface MobileScheduleCalendarProps {
  localizer: any;
  events: any[];
  height?: number;
  selectable?: boolean;
  onSelectEvent: (event: any) => void;
  onSelectSlot?: (slotInfo: {
    start: Date;
    end: Date;
    action?: string;
  }) => void;
  className?: string;
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Responsive schedule calendar: renders a native touch-first Month+Cards/Agenda view
 * on mobile (<768px) and a polished react-big-calendar view on tablet/desktop (>=768px).
 */
export default function MobileScheduleCalendar({
  localizer,
  events = [],
  height = 540,
  selectable = true,
  onSelectEvent,
  onSelectSlot,
  className = "",
}: MobileScheduleCalendarProps) {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 767px)").matches
      : true
  );
  const [currentMonth, setCurrentMonth] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [mobileMode, setMobileMode] = useState<"month" | "agenda">("month");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [currentMonth]);

  const eventsByDayKey = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const day of calendarDays) {
      const key = format(day, "yyyy-MM-dd");
      const dayEvents = events.filter((ev) => eventOverlapsDay(ev, day));
      if (dayEvents.length > 0) {
        map.set(key, dayEvents);
      }
    }
    return map;
  }, [calendarDays, events]);

  const selectedDayEvents = useMemo(
    () => events.filter((ev) => eventOverlapsDay(ev, selectedDate)),
    [events, selectedDate]
  );

  const monthAgendaEvents = useMemo(() => {
    const mStart = startOfMonth(currentMonth).getTime();
    const mEnd = endOfMonth(currentMonth).getTime();
    const filtered = events.filter((ev) => {
      const s = toValidDate(ev?.start);
      if (!s) return false;
      const e = toValidDate(ev?.end) ?? s;
      return startOfDay(s).getTime() <= mEnd && endOfDay(e).getTime() >= mStart;
    });
    return [...filtered].sort((a, b) => {
      const da = toValidDate(a?.start)?.getTime() ?? 0;
      const db = toValidDate(b?.start)?.getTime() ?? 0;
      return da - db;
    });
  }, [events, currentMonth]);

  const handleJumpToday = () => {
    const now = new Date();
    setCurrentMonth(now);
    setSelectedDate(now);
  };

  if (isMobile) {
    return (
      <div className={`w-full space-y-3 ${className}`}>
        {/* Compact Native Header */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
              aria-label="Previous month"
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate px-1">
              {format(currentMonth, "MMMM yyyy")}
            </h4>
            <button
              type="button"
              onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
              aria-label="Next month"
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 transition-colors"
            >
              Today
            </button>

            <div className="inline-flex p-0.5 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700">
              <button
                type="button"
                onClick={() => setMobileMode("month")}
                aria-label="Month grid view"
                className={`p-1.5 rounded-lg transition-all ${
                  mobileMode === "month"
                    ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-300 shadow-sm"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                <CalendarDays className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMode("agenda")}
                aria-label="Agenda list view"
                className={`p-1.5 rounded-lg transition-all ${
                  mobileMode === "agenda"
                    ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-300 shadow-sm"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {mobileMode === "month" ? (
          <>
            {/* Full-width 7-Column Touch Grid */}
            <div className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/60 p-2">
              <div className="grid grid-cols-7 gap-1 mb-1">
                {WEEKDAY_LABELS.map((day) => (
                  <div
                    key={day}
                    className="text-center text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-400 py-1"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day) => {
                  const key = format(day, "yyyy-MM-dd");
                  const dayEvents = eventsByDayKey.get(key) ?? [];
                  const inMonth = isSameMonth(day, currentMonth);
                  const isSelected = isSameDay(day, selectedDate);
                  const isToday = isSameDay(day, new Date());
                  const dots = dayEvents.slice(0, 3);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSelectedDate(day);
                        if (!inMonth) setCurrentMonth(day);
                      }}
                      className={`relative flex flex-col items-center justify-center h-11 rounded-xl transition-all select-none ${
                        isSelected
                          ? "bg-blue-600 text-white shadow-sm"
                          : isToday
                          ? "bg-blue-50 text-blue-700 ring-1 ring-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-700"
                          : inMonth
                          ? "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                          : "bg-transparent text-gray-400 dark:text-gray-500"
                      }`}
                    >
                      <span
                        className={`text-xs font-semibold leading-none ${
                          isSelected ? "font-bold" : ""
                        }`}
                      >
                        {format(day, "d")}
                      </span>

                      <div className="flex items-center justify-center gap-0.5 mt-1.5 h-1.5">
                        {dots.map((ev, idx) => (
                          <span
                            key={`${key}-dot-${idx}`}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{
                              backgroundColor: isSelected
                                ? "#ffffff"
                                : getScheduleEventColor(ev),
                            }}
                          />
                        ))}
                        {dayEvents.length > 3 && (
                          <span
                            className={`text-[8px] font-bold leading-none ${
                              isSelected
                                ? "text-blue-100"
                                : "text-gray-500 dark:text-gray-400"
                            }`}
                          >
                            +
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Day Jobs List */}
            <div className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800/80 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-400">
                    Selected Day
                  </p>
                  <h5 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                    {format(selectedDate, "EEEE, dd MMM yyyy")}
                  </h5>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                    {selectedDayEvents.length}{" "}
                    {selectedDayEvents.length === 1 ? "job" : "jobs"}
                  </span>

                  {onSelectSlot && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectSlot({
                          start: startOfDay(selectedDate),
                          end: endOfDay(selectedDate),
                          action: "select",
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Schedule
                    </button>
                  )}
                </div>
              </div>

              {selectedDayEvents.length === 0 ? (
                <div className="py-5 text-center rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-dashed border-gray-200 dark:border-gray-700">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    No jobs scheduled on this date.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                  {selectedDayEvents.map((ev, idx) => {
                    const color = getScheduleEventColor(ev);
                    const statusLabel = ev?.statusName;
                    return (
                      <button
                        key={ev?.id ?? `${idx}-${ev?.title}`}
                        type="button"
                        onClick={() => onSelectEvent(ev)}
                        className="w-full text-left flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/70 hover:bg-blue-50/50 dark:bg-gray-900/60 dark:hover:bg-gray-700/70 transition-colors active:scale-[0.99]"
                      >
                        <span
                          className="w-1 self-stretch rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {ev?.title || "Scheduled Job"}
                            </p>
                            {statusLabel && (
                              <span
                                className="px-2 py-0.5 rounded-full text-[10px] font-semibold text-white shrink-0"
                                style={{ backgroundColor: color }}
                              >
                                {statusLabel}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500 dark:text-gray-400">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {formatEventTimeSpan(ev)}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          /* Clean Mobile Agenda List View */
          <div className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800/80 p-3 space-y-2 max-h-[420px] overflow-y-auto">
            {monthAgendaEvents.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  No scheduled jobs in {format(currentMonth, "MMMM yyyy")}.
                </p>
                {onSelectSlot && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectSlot({
                        start: startOfDay(selectedDate),
                        end: endOfDay(selectedDate),
                        action: "select",
                      })
                    }
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Schedule Job
                  </button>
                )}
              </div>
            ) : (
              monthAgendaEvents.map((ev, idx) => {
                const start = toValidDate(ev?.start);
                const color = getScheduleEventColor(ev);
                return (
                  <button
                    key={ev?.id ?? `agenda-${idx}`}
                    type="button"
                    onClick={() => onSelectEvent(ev)}
                    className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/70 hover:bg-blue-50/50 dark:bg-gray-900/60 transition-colors"
                  >
                    <div
                      className="w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 text-white font-bold"
                      style={{ backgroundColor: color }}
                    >
                      <span className="text-xs leading-none">
                        {start ? format(start, "dd") : "--"}
                      </span>
                      <span className="text-[10px] uppercase opacity-90 mt-0.5 leading-none">
                        {start ? format(start, "MMM") : ""}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {ev?.title || "Scheduled Job"}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        <span className="truncate">
                          {formatEventTimeSpan(ev)}
                        </span>
                        {ev?.statusName && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-200/80 dark:bg-gray-700 text-gray-700 dark:text-gray-200 shrink-0">
                            {ev.statusName}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
    );
  }

  // Tablet & Desktop view: crisp modernized react-big-calendar
  return (
    <div
      className={`rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 sm:p-4 ${className}`}
    >
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height }}
        selectable={selectable}
        onSelectEvent={onSelectEvent}
        onSelectSlot={onSelectSlot}
        eventPropGetter={(event: any) => ({
          style: {
            backgroundColor: getScheduleEventColor(event),
            color: "white",
            borderRadius: "8px",
            padding: "3px 8px",
            border: "none",
            boxShadow: "0 1px 2px rgba(0,0,0,0.16)",
            fontSize: "12.5px",
            fontWeight: 500,
            lineHeight: 1.35,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          },
        })}
        components={{
          toolbar: (toolbarProps: any) => (
            <div className="rbc-toolbar flex flex-wrap justify-between items-center mb-3 gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toolbarProps.onNavigate("TODAY")}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 transition-colors"
                >
                  Today
                </button>
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={() => toolbarProps.onNavigate("PREV")}
                  className="p-1.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={() => toolbarProps.onNavigate("NEXT")}
                  className="p-1.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <h2 className="font-bold text-base sm:text-lg text-gray-900 dark:text-white">
                {toolbarProps.label}
              </h2>

              <div className="inline-flex p-1 rounded-xl bg-gray-100 dark:bg-gray-800 gap-1">
                {["month", "week", "day", "agenda"].map((view) => (
                  <button
                    type="button"
                    key={view}
                    onClick={() => toolbarProps.onView(view)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      toolbarProps.view === view
                        ? "bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-300 shadow-sm"
                        : "text-gray-600 dark:text-gray-300 hover:text-gray-900"
                    }`}
                  >
                    {view.charAt(0).toUpperCase() + view.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          ),
          event: ({ event }: any) => (
            <div
              className="max-h-14 overflow-hidden"
              title={`${event.title} - ${event.statusName || event.status || ""}`}
            >
              <strong className="block truncate">{event.title}</strong>
            </div>
          ),
        }}
      />
    </div>
  );
}
