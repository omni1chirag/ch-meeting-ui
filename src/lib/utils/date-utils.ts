import { formatInTimeZone, toZonedTime } from "date-fns-tz";
import dayjs from "dayjs";

export class DateUtils {

  static parse(date: string) {
    return dayjs(date);
  }

  static isInvalid(date: string): boolean {
    return !dayjs(date).isValid();
  }

  private static resolveTz(timezone?: string) {
    return timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  static isPast(date: string, timezone?: string): boolean {
    const tz = this.resolveTz(timezone);
    const zonedDate = toZonedTime(date, tz);
    const nowZoned = toZonedTime(new Date(), tz);

    return dayjs(zonedDate).isBefore(dayjs(nowZoned));
  }

  static isFuture(date: string, timezone?: string): boolean {
    const tz = this.resolveTz(timezone);
    const zonedDate = toZonedTime(date, tz);
    const nowZoned = toZonedTime(new Date(), tz);

    return dayjs(zonedDate).isAfter(dayjs(nowZoned));
  }

  static diffMinutes(start: string, end: string): number {
    return dayjs(end).diff(dayjs(start), "minute");
  }

  static diffHours(start: string, end: string): number {
    return dayjs(end).diff(dayjs(start), "hour", true);
  }

  static formatDateTime(
    iso?: string | null,
    timezone?: string
  ) {
    if (!iso) return "--";

    return formatInTimeZone(
      iso,
      timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      this.detectTimezoneFormat(timezone)
    );
  }

  static formatTime(
    iso?: string | null,
    timezone?: string
  ) {
    if (!iso) return "--";

    return formatInTimeZone(
      iso,
      timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      "hh:mm a"
    );
  }

  static formatDateOnly(
    iso?: string | null,
    timezone?: string
  ) {
    if (!iso) return "--";

    return formatInTimeZone(
      iso,
      timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      this.detectTimezoneFormat(timezone)
    );
  }

  static detectTimezoneFormat(tz: string | undefined) {
    const isUSTimezone =
      tz ? tz.includes("America/") : false;

    return isUSTimezone
      ? "MM/dd/yyyy hh:mm a"
      : "dd/MM/yyyy hh:mm a";
  }
}
