export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

export function getParam(raw: string | string[] | undefined): string {
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
}

export function parsePagination(
  query: Record<string, unknown>,
  defaultLimit = 20,
  maxLimit = 50,
) {
  const page = Math.max(1, Math.floor(Number(query.page) || 1));
  const limit = Math.min(
    maxLimit,
    Math.max(1, Math.floor(Number(query.limit) || defaultLimit)),
  );
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  return { page, limit, from, to };
}

export function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_REGEX.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function isValidTime(timeStr: string): boolean {
  return TIME_REGEX.test(timeStr);
}

/**
 * Checks whether a YYYY-MM-DD date (and optional HH:MM[:SS] time) is not in the past.
 * Uses UTC date/time comparison when time is omitted (compares calendar date against today).
 */
export function isFutureOrTodayDate(dateStr: string): boolean {
  if (!isValidCalendarDate(dateStr)) {
    return false;
  }

  const today = new Date();
  const todayStr = [
    today.getUTCFullYear(),
    String(today.getUTCMonth() + 1).padStart(2, "0"),
    String(today.getUTCDate()).padStart(2, "0"),
  ].join("-");

  return dateStr >= todayStr;
}

export function isFutureDateTime(dateStr: string, timeStr: string): boolean {
  if (!isValidCalendarDate(dateStr) || !isValidTime(timeStr)) {
    return false;
  }

  const normalizedTime = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
  const scheduled = new Date(`${dateStr}T${normalizedTime}Z`);

  if (Number.isNaN(scheduled.getTime())) {
    return false;
  }

  return scheduled.getTime() > Date.now();
}
