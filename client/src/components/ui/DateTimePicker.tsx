"use client";

import { useState } from "react";
import { format, isValid, setHours, setMinutes, setSeconds, setMilliseconds } from "date-fns";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

interface DateTimePickerProps {
  id?: string;
  /** ISO-8601 datetime string or empty string when unset. */
  value: string;
  /** Emits a combined ISO-8601 datetime string, or "" when cleared. */
  onChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  allowClear?: boolean;
  placeholder?: string;
  error?: string | null;
  align?: "start" | "center" | "end";
  className?: string;
}

function parseIsoDate(value: string): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return isValid(parsed) ? parsed : undefined;
}

function toTimeInputString(date: Date | undefined): string {
  if (!date) return "09:00";
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function combineDateAndTime(date: Date, timeStr: string): string {
  const [rawH = "09", rawM = "00"] = timeStr.split(":");
  const hours = Math.min(23, Math.max(0, Number.parseInt(rawH, 10) || 0));
  const minutes = Math.min(59, Math.max(0, Number.parseInt(rawM, 10) || 0));

  const combined = setMilliseconds(
    setSeconds(setMinutes(setHours(date, hours), minutes), 0),
    0
  );
  return combined.toISOString();
}

export function DateTimePicker({
  id,
  value,
  onChange,
  disabled = false,
  required = false,
  allowClear = true,
  placeholder = "MM/DD/YYYY HH:mm",
  error,
  align = "end",
  className,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);

  const selectedDate = parseIsoDate(value);
  const timeValue = toTimeInputString(selectedDate);
  const displayValue = selectedDate
    ? format(selectedDate, "MM/dd/yyyy hh:mm a")
    : "";

  const currentYear = new Date().getFullYear();

  const handleSelectDate = (nextDay: Date | undefined) => {
    if (!nextDay) return;
    onChange(combineDateAndTime(nextDay, timeValue));
  };

  const handleTimeChange = (nextTime: string) => {
    if (!nextTime) return;
    const baseDate = selectedDate ?? new Date();
    onChange(combineDateAndTime(baseDate, nextTime));
  };

  const handleSetNow = () => {
    const now = new Date();
    onChange(combineDateAndTime(now, toTimeInputString(now)));
    setOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setOpen(false);
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-required={required}
            aria-invalid={Boolean(error)}
            onKeyDown={(e) => {
              if (!disabled && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                setOpen((prev) => !prev);
              }
            }}
            id={id}
            className={cn(
              "flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-[#0F0F10] px-2.5 transition-colors focus-visible:outline-none",
              error
                ? "border-rose-500/70 ring-1 ring-rose-500/30"
                : open
                  ? "border-[#FF6B00] ring-1 ring-[#FF6B00]"
                  : "border-[#27272A] hover:border-[#3F3F46]",
              disabled ? "pointer-events-none cursor-not-allowed opacity-60" : "cursor-pointer"
            )}
          >
            <span
              className={cn(
                "truncate font-mono text-[11px] sm:text-[12px]",
                displayValue ? "text-[#F4F4F5]" : "text-[#A1A1AA]/70"
              )}
            >
              {displayValue || placeholder}
            </span>

            <div className="flex shrink-0 items-center gap-1">
              {allowClear && value && !disabled && (
                <button
                  type="button"
                  aria-label="Clear due date and time"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                  className="rounded p-0.5 text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <CalendarIcon
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  error
                    ? "text-rose-400"
                    : open
                      ? "text-[#FF6B00]"
                      : "text-[#A1A1AA]"
                )}
                aria-hidden="true"
              />
            </div>
          </div>
        </PopoverTrigger>

        <PopoverContent align={align} className="w-auto p-3">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleSelectDate}
            defaultMonth={selectedDate ?? new Date()}
            captionLayout="dropdown"
            startMonth={new Date(currentYear - 5, 0)}
            endMonth={new Date(currentYear + 10, 11)}
            hideNavigation={false}
          />

          {/* Time Picker Row */}
          <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#27272A] pt-3">
            <label
              htmlFor={`${id ?? "datetime"}-time`}
              className="flex items-center gap-1.5 text-[12px] font-medium text-[#A1A1AA]"
            >
              <Clock className="h-3.5 w-3.5 text-[#FF6B00]" aria-hidden="true" />
              <span>Time</span>
            </label>
            <input
              id={`${id ?? "datetime"}-time`}
              type="time"
              value={timeValue}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="h-8 rounded-md border border-[#27272A] bg-[#0F0F10] px-2 font-mono text-[12px] text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none focus:ring-1 focus:ring-[#FF6B00]"
            />
          </div>

          {/* Footer Actions */}
          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#27272A] pt-2.5">
            <div className="flex items-center gap-1.5">
              {allowClear && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={handleSetNow}
                className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium text-[#FF6B00] transition-colors hover:bg-[#2A1609]"
              >
                Now
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-md bg-[#FF6B00] px-3 py-1 text-[11px] font-semibold text-[#0F0F10] transition-opacity hover:opacity-90"
            >
              Done
            </button>
          </div>
        </PopoverContent>
      </Popover>

      {error && (
        <p role="alert" className="text-[11px] text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
