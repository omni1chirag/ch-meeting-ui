"use client";

import { useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addMinutes } from "date-fns";
import { CommonSelect } from "../fields/common-select";
import { toZonedTime, fromZonedTime, formatInTimeZone } from "date-fns-tz";

interface DateTimePickerProps {
  readonly id?: string;
  readonly label?: string;
  readonly value?: string; // ISO string
  readonly timezone: string;
  readonly onChange: (iso: string) => void;
  readonly defaultSelected?: boolean;
}

export function DateTimePicker({
  id,
  label,
  value,
  timezone,
  onChange,
  defaultSelected = false,
}: DateTimePickerProps) {

  /** Round time to next 0,15,30,45 */
  const roundToNearestQuarterHour = (date: Date) => {
    const minutes = date.getMinutes();
    const roundedMinutes = Math.ceil(minutes / 15) * 15;
    date.setMinutes(roundedMinutes === 60 ? 0 : roundedMinutes, 0, 0);

    if (roundedMinutes === 60) {
      date.setHours(date.getHours() + 1);
    }
    return date;
  };

  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState("");

  /** Handle default selected datetime on mount */
  useEffect(() => {
  if (!value && defaultSelected) {

    const nowUtc = new Date();

    // convert current moment to selected timezone
    const zonedNow = toZonedTime(nowUtc, timezone);

    const rounded = roundToNearestQuarterHour(new Date(zonedNow));

    const setDatefn = (rounded: Date) => {
      setDate(rounded);
      setTime(formatInTimeZone(rounded, timezone, "HH:mm"));
    }
    
    setDatefn(rounded);

    // store back as UTC ISO
    const utcDate = fromZonedTime(rounded, timezone);
    onChange(utcDate.toISOString());
  }
}, [defaultSelected, value, timezone]);


  /** Sync when value prop changes */
  useEffect(() => {
    const setDatefn = (value?: string) => {
      // Convert ISO -> zoned date for calendar
      const zoned = value ? toZonedTime(value, timezone) : null;
      setDate(zoned);
      // derive time directly from ISO
      setTime(value ? formatInTimeZone(value, timezone, "HH:mm") : "");
    }
    if (!value) {
      if (!defaultSelected) {
        setDatefn();
      }
      return;
    }

    setDatefn(value);

  }, [value, timezone]);


  // UPDATE PARENT WHEN INTERNAL CHANGES
  const apply = (d: Date | null, t: string) => {
    if (!d || !t) return;

    const [h, m] = t.split(":").map(Number);

    const combined = new Date(d);
    combined.setHours(h, m, 0, 0);

    const utcDate = fromZonedTime(combined, timezone);
    onChange(utcDate.toISOString());
  };


  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
          {label}<span className="text-red-500">*</span>
        </label>
      )}

      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            className="w-full justify-start text-left font-normal"
          >
            {value
              ? formatInTimeZone(
  value,
  timezone,
                  "MMM dd, yyyy hh:mm a"
                )
              : "Select date & time"}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-4 space-y-4">
          {/* Calendar */}
          <Calendar
            mode="single"
            selected={date || undefined}
            onSelect={(d) => {
              if (!d) return;

              const [h, m] = time
                ? time.split(":").map(Number)
                : [0, 0];

              const updated = new Date(d);
              updated.setHours(h, m, 0, 0);

              setDate(updated);
              apply(updated, `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
            }}

          />

          {/* Time Picker */}
          <div className="space-y-1">
            <label htmlFor="time-input" className="text-xs font-medium">Time</label>
            <Input
              id="time-input"
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                apply(date, e.target.value);
              }}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

// DateTimeWithDuration Component
interface DateTimeWithDurationProps {
  readonly start: string;
  readonly end: string;
  readonly timezone: string;
  readonly setStart: (iso: string) => void;
  readonly setEnd: (iso: string) => void;
  readonly defaultSelected?: boolean;
}

export function DateTimeWithDuration({
  start,
  end,
  timezone,
  setStart,
  setEnd,
  defaultSelected = false
}: DateTimeWithDurationProps) {

  const durationOptions = [
    { label: "Select duration", minutes: 0 },
    { label: "5 minutes", minutes: 5 },
    { label: "10 minutes", minutes: 10 },
    { label: "15 minutes", minutes: 15 },
    { label: "30 minutes", minutes: 30 },
    { label: "45 minutes", minutes: 45 },
    { label: "1 hour", minutes: 60 },
    { label: "1 hr 30 min", minutes: 90 },
    { label: "2 hours", minutes: 120 },
  ];

  const [duration, setDuration] = useState<number>(15);

  useEffect(() => {
    if (!start || !end) return;

    const diffMinutes = Math.round(
      (new Date(end).getTime() - new Date(start).getTime()) / 60000
    );

    const matched = durationOptions.find(d => d.minutes === diffMinutes);

    const durationSet = (data: number) => {
      setDuration(data);
    }

    if (matched) {
      durationSet(matched.minutes);
    } else {
      durationSet(0);
    }
  }, [start, end]);

  const handleStartChange = (iso: string) => {
    setStart(iso);
    const newEnd = addMinutes(new Date(iso), duration);
    setEnd(newEnd.toISOString());
  };

  const handleEndChange = (iso: string) => {
    setEnd(iso);
  };

  const handleDurationSelect = (minutes: number) => {
    setDuration(minutes);

    if (!start) return;

    const newEnd = addMinutes(new Date(start), minutes);
    setEnd(newEnd.toISOString());
  };

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <DateTimePicker
        id="start-time"
        label="Start Time"
        value={start}
        timezone={timezone}
        onChange={handleStartChange}
        defaultSelected={defaultSelected}
      />

      <CommonSelect
        label="Duration"
        placeholder="Select duration"
        value={String(duration)}
        options={durationOptions.map((d) => ({
          label: d.label,
          value: String(d.minutes),
        }))}
        onChange={(value) => {
          const minutes = Number(value);
          handleDurationSelect(minutes);
        }}
      />

      <DateTimePicker
        id="end-time"
        label="End Time"
        value={end}
        timezone={timezone}
        onChange={handleEndChange}
      />
    </div>
  );
}
