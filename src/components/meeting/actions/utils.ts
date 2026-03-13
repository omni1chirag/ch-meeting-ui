"use client";

import { DateUtils } from "@/lib/utils/date-utils";
import { toZonedTime } from "date-fns-tz";
import dayjs from "dayjs";

export function safeTime(iso?: string | null) {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return null;
  return t;
}

export function isBeforeStart(iso?: string | null, timezone?: string) {
  if (!iso) return true; // don't block UI if date missing/invalid
  if (timezone) {
    return DateUtils.isFuture(iso, timezone);
  }
  const t = safeTime(iso);
  if (!t) return true;
  return Date.now() < t;
}

export function isAfterStart(iso?: string | null, timezone?: string) {
  if (!iso) return false;
  if (timezone) {
    return DateUtils.isPast(iso, timezone);
  }
  const t = safeTime(iso);
  if (!t) return false;
  return Date.now() > t;
}

export function withinGrace(iso?: string | null, graceMinutes = 15, timezone?: string) {
  if (!iso) return false;

  if (timezone) {
    const tz = timezone;
    const zonedDate = toZonedTime(iso, tz);
    const nowZoned = toZonedTime(new Date(), tz);
    const diffMinutes = dayjs(nowZoned).diff(dayjs(zonedDate), 'minute', true); // get exact minutes
    return diffMinutes > 0 && diffMinutes <= graceMinutes;
  }

  const t = safeTime(iso);
  if (!t) return false;
  const now = Date.now();
  return now > t && now <= t + graceMinutes * 60_000;
}
