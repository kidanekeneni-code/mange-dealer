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
 * Checks whether a YYYY-MM-DD date is today or in the future across active timezones
 * (uses UTC-12 floor so valid 'today' submissions in negative offsets aren't rejected).
 */
export function isFutureOrTodayDate(dateStr: string): boolean {
  if (!isValidCalendarDate(dateStr)) {
    return false;
  }

  const earliestActive = new Date(Date.now() - 12 * 60 * 60 * 1000);
  const minTodayStr = [
    earliestActive.getUTCFullYear(),
    String(earliestActive.getUTCMonth() + 1).padStart(2, "0"),
    String(earliestActive.getUTCDate()).padStart(2, "0"),
  ].join("-");

  return dateStr >= minTodayStr;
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
