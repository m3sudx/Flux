"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/cn";

interface DatePickerProps {
  id?: string;
  value: string; // "YYYY-MM-DD" or ""
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  align?: "left" | "right";
  className?: string;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function parseYmd(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function formatYmd(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function formatDisplay(value: string): string {
  const parsed = parseYmd(value);
  if (!parsed) return "";
  const mm = String(parsed.month + 1).padStart(2, "0");
  const dd = String(parsed.day).padStart(2, "0");
  return `${mm}/${dd}/${parsed.year}`;
}

export function DatePicker({
  id,
  value,
  onChange,
  disabled = false,
  placeholder = "MM/DD/YYYY",
  align = "right",
  className,
}: DatePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const now = new Date();
  const todayYmd = formatYmd(now.getFullYear(), now.getMonth(), now.getDate());

  const parsedValue = parseYmd(value);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(
    parsedValue?.year ?? now.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    parsedValue?.month ?? now.getMonth()
  );

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      const target = parseYmd(value);
      setViewYear(target?.year ?? now.getFullYear());
      setViewMonth(target?.month ?? now.getMonth());
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const yearOptions = useMemo(() => {
    const baseYear = now.getFullYear();
    const start = Math.min(baseYear - 5, viewYear);
    const end = Math.max(baseYear + 10, viewYear);
    const years: number[] = [];
    for (let y = start; y <= end; y += 1) {
      years.push(y);
    }
    return years;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewYear]);

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<number | null> = [];

    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push(d);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    onChange(formatYmd(viewYear, viewMonth, day));
    setOpen(false);
  };

  const displayText = formatDisplay(value);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-[#0F0F10] px-2.5 transition-colors",
          open
            ? "border-[#FF6B00] ring-1 ring-[#FF6B00]"
            : "border-[#27272A] hover:border-[#3F3F46]",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
        )}
        onClick={toggleOpen}
      >
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            toggleOpen();
          }}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-2 bg-transparent text-left font-mono text-[12px] focus:outline-none",
            displayText ? "text-[#F4F4F5]" : "text-[#A1A1AA]/70",
            disabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
        >
          <span className="truncate">{displayText || placeholder}</span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          {value && !disabled && (
            <button
              type="button"
              aria-label="Clear due date"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="rounded p-0.5 text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <Calendar
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              open ? "text-[#FF6B00]" : "text-[#A1A1AA]"
            )}
            aria-hidden="true"
          />
        </div>
      </div>

      {open && !disabled && (
        <div
          role="dialog"
          aria-label="Choose due date"
          className={cn(
            "absolute z-50 mt-1.5 w-[272px] rounded-xl border border-[#27272A] bg-[#161618] p-3 shadow-2xl",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {/* Month / Year Navigation */}
          <div className="mb-2.5 flex items-center justify-between gap-1.5">
            <button
              type="button"
              aria-label="Previous month"
              onClick={goPrevMonth}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#27272A] bg-[#0F0F10] text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-1">
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="h-7 min-w-0 flex-1 rounded-md border border-[#27272A] bg-[#0F0F10] px-1.5 text-[11px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none cursor-pointer"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name.slice(0, 3)}
                  </option>
                ))}
              </select>

              <select
                aria-label="Select year"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="h-7 w-[68px] shrink-0 rounded-md border border-[#27272A] bg-[#0F0F10] px-1.5 font-mono text-[11px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              aria-label="Next month"
              onClick={goNextMonth}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#27272A] bg-[#0F0F10] text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {DAY_LABELS.map((label) => (
              <span
                key={label}
                className="py-1 font-mono text-[10px] font-medium uppercase text-[#A1A1AA]"
              >
                {label}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-8" />;
              }

              const cellYmd = formatYmd(viewYear, viewMonth, day);
              const isSelected = cellYmd === value;
              const isToday = cellYmd === todayYmd;

              return (
                <button
                  key={cellYmd}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  aria-label={`${MONTH_NAMES[viewMonth]} ${day}, ${viewYear}`}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex h-8 items-center justify-center rounded-md font-mono text-[12px] transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[#FF6B00] font-semibold text-[#0F0F10]"
                      : isToday
                        ? "border border-[#FF6B00]/50 bg-[#2A1609] font-medium text-[#FF8C52] hover:bg-[#FF6B00]/20"
                        : "text-[#F4F4F5] hover:bg-[#1C1C1F]"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer Quick Actions */}
          <div className="mt-2.5 flex items-center justify-between border-t border-[#27272A] pt-2">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="rounded px-2 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(todayYmd);
                setOpen(false);
              }}
              className="rounded px-2 py-1 text-[11px] font-medium text-[#FF6B00] transition-colors hover:bg-[#2A1609] cursor-pointer"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
