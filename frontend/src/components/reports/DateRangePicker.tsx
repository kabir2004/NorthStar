"use client";

import * as React from "react";
import { format, parseISO, startOfDay, endOfDay, isBefore, isAfter } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar, type DateRange } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function toDateRange(start: string, end: string): DateRange | undefined {
  if (!start || !end) return undefined;
  try {
    const from = startOfDay(parseISO(start));
    const to = endOfDay(parseISO(end));
    if (isAfter(from, to)) return undefined;
    return { from, to };
  } catch {
    return undefined;
  }
}

function rangeToStartEnd(range: DateRange | undefined): { start: string; end: string } | null {
  if (!range?.from) return null;
  const from = range.from;
  const to = range.to && !isBefore(range.to, from) ? range.to : from;
  return {
    start: format(from, "yyyy-MM-dd"),
    end: format(to, "yyyy-MM-dd"),
  };
}

export interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onRangeChange: (start: string, end: string) => void;
  className?: string;
}

export function DateRangePicker({
  startDate,
  endDate,
  onRangeChange,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const appliedRange = toDateRange(startDate, endDate);
  // Pending selection while picker is open — only apply when both dates chosen (trip-booking style)
  const [pendingRange, setPendingRange] = React.useState<DateRange | undefined>(undefined);

  const displayRange = appliedRange;
  const selectionInCalendar = open ? (pendingRange ?? appliedRange) : appliedRange;

  React.useEffect(() => {
    if (open) setPendingRange(toDateRange(startDate, endDate));
  }, [open, startDate, endDate]);

  const handleSelect = (next: DateRange | undefined) => {
    if (!next?.from) {
      setPendingRange(undefined);
      return;
    }
    const hasBoth = next.to != null;
    if (hasBoth) {
      const parsed = rangeToStartEnd(next);
      if (parsed) {
        onRangeChange(parsed.start, parsed.end);
      }
      setOpen(false);
      setPendingRange(undefined);
    } else {
      setPendingRange(next);
    }
  };

  const displayText = displayRange?.from
    ? displayRange.to && displayRange.from.getTime() !== displayRange.to.getTime()
      ? `${format(displayRange.from, "MMM d, yyyy")} – ${format(displayRange.to, "MMM d, yyyy")}`
      : format(displayRange.from, "MMM d, yyyy")
    : "Check-in – Check-out";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-11 items-center gap-2 rounded-xl border border-border bg-white px-4 py-2 text-left text-sm font-medium shadow-sm ring-1 ring-black/[0.02] transition-colors",
            "dark:bg-white dark:border-slate-200 dark:ring-slate-200/50",
            "hover:bg-muted/50 focus:outline-none focus:ring-1 focus:ring-ring",
            "min-w-[260px]",
            className
          )}
        >
          <CalendarIcon className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
          <span className="text-foreground dark:text-slate-900 truncate">
            {displayText}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <div className="border-b border-border px-3 py-2">
          <p className="text-xs text-muted-foreground">
            Select check-in and check-out. Report updates when both are chosen.
          </p>
        </div>
        <Calendar
          mode="range"
          defaultMonth={selectionInCalendar?.from ?? new Date()}
          selected={selectionInCalendar}
          onSelect={handleSelect}
          numberOfMonths={2}
          disabled={{ after: new Date() }}
        />
      </PopoverContent>
    </Popover>
  );
}
