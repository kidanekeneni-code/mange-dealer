export type DeadlineOptionLabels = {
  asap: string;
  oneMonth: string;
  threeMonths: string;
  noRush: string;
  other?: string;
};

const RAW_CODE_REGEX =
  /\b(no_rush|no-rush|as_soon_as_possible|within_1_month|within_month|within_3_months|within_1_week|within_2_weeks|this_week|within_week|not_important)\b/gi;

export function formatDeadlineOptionLabel(
  rawOption?: string | null,
  labels?: DeadlineOptionLabels,
): string {
  if (typeof rawOption !== "string") return "";
  const trimmed = rawOption.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (
    lower === "no_rush" ||
    lower === "no-rush" ||
    lower === "none"
  ) {
    return labels?.noRush ?? "No rush / no deadline";
  }
  if (
    lower === "as_soon_as_possible" ||
    lower === "asap" ||
    lower === "urgent" ||
    lower === "immediately"
  ) {
    return labels?.asap ?? "As soon as possible";
  }
  if (lower === "within_1_month" || lower === "within_month") {
    return labels?.oneMonth ?? "Within 1 month";
  }
  if (lower === "within_3_months") {
    return labels?.threeMonths ?? "Within 3 months";
  }
  if (lower === "within_1_week" || lower === "within_week" || lower === "this_week") {
    return "Within 1 week";
  }
  if (lower === "within_2_weeks") {
    return "Within 2 weeks";
  }
  if (lower === "not_important") {
    return "Not important";
  }
  if (lower === "today") {
    return "Today";
  }
  if (lower === "flexible") {
    return "Flexible";
  }
  if (lower === "other") {
    return labels?.other ?? "Other";
  }

  return trimmed;
}

export function formatDeadlineDisplay(
  deadlineDate?: string | null,
  deadlineOption?: string | null,
  labels?: DeadlineOptionLabels,
  noDeadlineFallback = "No deadline",
): string {
  if (typeof deadlineDate === "string" && deadlineDate.trim()) {
    return deadlineDate.trim().slice(0, 10);
  }
  const formattedOption = formatDeadlineOptionLabel(deadlineOption, labels);
  if (formattedOption) {
    return formattedOption;
  }
  return noDeadlineFallback;
}

export function replaceRawDeadlineCodesInText(
  text: string,
  labels?: DeadlineOptionLabels,
): string {
  if (!text) return text;
  return text.replace(RAW_CODE_REGEX, (match) => {
    const formatted = formatDeadlineOptionLabel(match, labels);
    return formatted || match;
  });
}
