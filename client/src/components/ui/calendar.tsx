"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/cn";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-1 text-[#F4F4F5]", className)}
      classNames={{
        root: "w-fit select-none",
        months: "flex flex-col gap-3",
        month: "flex flex-col gap-2.5",
        month_caption: "relative flex h-8 items-center justify-center px-8",
        caption_label: "text-[13px] font-semibold text-[#F4F4F5]",
        dropdowns: "flex items-center gap-1.5",
        dropdown_root: "relative inline-flex items-center",
        dropdown:
          "h-7 cursor-pointer rounded-md border border-[#27272A] bg-[#0F0F10] px-2 text-[11px] font-medium text-[#F4F4F5] focus:border-[#FF6B00] focus:outline-none",
        nav: "absolute inset-x-0 top-0 flex h-8 items-center justify-between px-0.5 pointer-events-none",
        button_previous:
          "pointer-events-auto inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#27272A] bg-[#0F0F10] text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5]",
        button_next:
          "pointer-events-auto inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#27272A] bg-[#0F0F10] text-[#A1A1AA] transition-colors hover:bg-[#1C1C1F] hover:text-[#F4F4F5]",
        month_grid: "w-full border-collapse",
        weekdays: "grid grid-cols-7",
        weekday:
          "py-1 text-center font-mono text-[10px] font-medium uppercase text-[#A1A1AA]",
        weeks: "flex flex-col gap-0.5",
        week: "grid grid-cols-7 gap-0.5",
        day: "h-8 w-8 p-0 text-center",
        day_button:
          "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md font-mono text-[12px] text-[#F4F4F5] transition-colors hover:bg-[#1C1C1F] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF6B00]",
        selected:
          "[&>button]:bg-[#FF6B00] [&>button]:font-semibold [&>button]:text-[#0F0F10] [&>button]:hover:bg-[#FF6B00]",
        today:
          "[&>button]:border [&>button]:border-[#FF6B00]/50 [&>button]:bg-[#2A1609] [&>button]:font-medium [&>button]:text-[#FF8C52]",
        outside: "[&>button]:text-[#A1A1AA]/35",
        disabled:
          "[&>button]:pointer-events-none [&>button]:opacity-35 [&>button]:cursor-not-allowed",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClassName }) =>
          orientation === "left" ? (
            <ChevronLeft className={cn("h-3.5 w-3.5", chevronClassName)} />
          ) : (
            <ChevronRight className={cn("h-3.5 w-3.5", chevronClassName)} />
          ),
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
