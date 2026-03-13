"use client";

import { useMemo, useEffect } from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { SearchableSelect } from "../fields/searchableSelect";

dayjs.extend(utc);
dayjs.extend(timezone);

type Props = {
  readonly value?: string;
  readonly onChange: (tz: string) => void;
};

export function TimezoneSelector({ value, onChange }: Props) {

  // Detect system timezone
  const systemTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // If no value provided → set system timezone
  useEffect(() => {
    if (!value) {
      onChange(systemTimezone);
    }
  }, [value, onChange, systemTimezone]);

  const options = useMemo(() => {
    return Intl.supportedValuesOf("timeZone")
      .map((tz) => {
        const [cityRaw] = tz.split("/dashboard");
        const city = cityRaw?.replace(/_/g, " ") ?? tz;
        const offset = dayjs().tz(tz).format("UTCZ");

        return {
          value: tz,
          label: `${city} (${offset})`,
          search: `${city} ${offset}`.toLowerCase(),
        };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, []);

  return (
    <SearchableSelect
      value={value ?? systemTimezone}
      onChange={onChange}
      placeholder="Select timezone"
      searchPlaceholder="Search city, region, or UTC…"
      emptyText="No timezone found."
      options={options}
    />
  );
}
