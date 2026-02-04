"use client";

import * as React from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isBefore,
  isAfter,
  isWithinInterval,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface CalendarProps {
  mode?: "range";
  selected?: DateRange;
  onSelect?: (range: DateRange | undefined) => void;
  defaultMonth?: Date;
  numberOfMonths?: number;
  disabled?: { after?: Date; before?: Date };
  className?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function Calendar({
  mode = "range",
  selected,
  onSelect,
  defaultMonth,
  numberOfMonths = 2,
  disabled,
  className,
}: CalendarProps) {
  const [month, setMonth] = React.useState(defaultMonth ?? selected?.from ?? new Date());

  const isDisabled = (d: Date) => {
    if (disabled?.after && isAfter(d, disabled.after)) return true;
    if (disabled?.before && isBefore(d, disabled.before)) return true;
    return false;
  };

  const isInRange = (d: Date) => {
    if (!selected?.from) return false;
    const to = selected.to ?? selected.from;
    return isWithinInterval(d, { start: selected.from, end: to });
  };

  const isRangeStart = (d: Date) => selected?.from && isSameDay(d, selected.from);
  const isRangeEnd = (d: Date) => {
    const to = selected?.to ?? selected?.from;
    return to && isSameDay(d, to);
  };

  const handleDayClick = (d: Date) => {
    if (!onSelect || mode !== "range") return;
    if (isDisabled(d)) return;

    const from = selected?.from;
    const to = selected?.to;

    // New selection: no range or full range already chosen
    if (!from || (from && to)) {
      onSelect({ from: d, to: undefined });
      return;
    }
    // Same day as check-in = one-day stay (trip booking style)
    if (isSameDay(d, from)) {
      onSelect({ from, to: from });
      return;
    }
    if (isBefore(d, from)) {
      onSelect({ from: d, to: from });
    } else {
      onSelect({ from, to: d });
    }
  };

  const weeks = (m: Date) => {
    const start = startOfWeek(startOfMonth(m));
    const end = endOfWeek(endOfMonth(m));
    const days: Date[] = [];
    let d = start;
    while (d <= end) {
      days.push(d);
      d = addDays(d, 1);
    }
    const result: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) result.push(days.slice(i, i + 7));
    return result;
  };

  const months = React.useMemo(() => {
    const list: Date[] = [];
    for (let i = 0; i < numberOfMonths; i++) list.push(addMonths(month, i));
    return list;
  }, [month, numberOfMonths]);

  return (
    <div className={cn("p-3", className)}>
      <div className="flex items-center justify-between mb-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setMonth(subMonths(month, 1))}
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium text-foreground">
          {numberOfMonths === 1
            ? format(month, "MMMM yyyy")
            : `${format(months[0], "MMM yyyy")} – ${format(months[months.length - 1], "MMM yyyy")}`}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setMonth(addMonths(month, 1))}
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-col sm:flex-row gap-6">
        {months.map((m) => (
          <div key={m.getTime()} className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground text-center">
              {format(m, "MMMM yyyy")}
            </span>
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {WEEKDAYS.map((w) => (
                <div
                  key={w}
                  className="h-9 w-9 flex items-center justify-center text-[11px] font-normal text-muted-foreground"
                >
                  {w}
                </div>
              ))}
              {weeks(m).map((week, wi) =>
                week.map((d) => {
                  const outside = !isSameMonth(d, m);
                  const disabled = isDisabled(d);
                  const inRange = isInRange(d);
                  const rangeStart = isRangeStart(d);
                  const rangeEnd = isRangeEnd(d);
                  const today =
                    isSameDay(d, new Date()) &&
                    !rangeStart &&
                    !rangeEnd;

                  return (
                    <div
                      key={d.getTime()}
                      className={cn(
                        "relative flex items-center justify-center p-0.5",
                        outside && "opacity-40"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleDayClick(d)}
                        disabled={disabled}
                        className={cn(
                          "h-9 w-9 rounded-md text-sm font-normal transition-colors",
                          "hover:bg-muted focus:outline-none focus:ring-1 focus:ring-ring disabled:pointer-events-none disabled:opacity-50",
                          inRange && !rangeStart && !rangeEnd && "bg-primary/10 text-foreground",
                          rangeStart && "bg-primary text-primary-foreground hover:bg-primary",
                          rangeEnd && "bg-primary text-primary-foreground hover:bg-primary",
                          today && !inRange && "bg-muted text-muted-foreground",
                          !inRange && !rangeStart && !rangeEnd && !today && "text-foreground"
                        )}
                      >
                        {format(d, "d")}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
