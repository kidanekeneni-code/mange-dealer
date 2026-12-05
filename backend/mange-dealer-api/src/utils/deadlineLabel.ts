const DEADLINE_CODE_LABELS: Record<string, string> = {
  no_rush: "No rush / no deadline",
  "no-rush": "No rush / no deadline",
  none: "No rush / no deadline",
  not_important: "Not important",
  as_soon_as_possible: "As soon as possible",
  asap: "As soon as possible",
  urgent: "As soon as possible",
  immediately: "As soon as possible",
  today: "Today",
  this_week: "Within 1 week",
  within_week: "Within 1 week",
  within_1_week: "Within 1 week",
  within_2_weeks: "Within 2 weeks",
  within_1_month: "Within 1 month",
  within_month: "Within 1 month",
  within_3_months: "Within 3 months",
  flexible: "Flexible",
};

const DEADLINE_CODE_TOKEN_REGEX =
  /\b(no_rush|no-rush|as_soon_as_possible|within_1_month|within_month|within_3_months|within_1_week|within_2_weeks|this_week|within_week|not_important)\b/gi;

export function formatDeadlineOption(rawOption: unknown): string {
  if (typeof rawOption !== "string") {
    return "";
  }
  const trimmed = rawOption.trim();
  if (!trimmed) {
    return "";
  }
  const lower = trimmed.toLowerCase();
  return DEADLINE_CODE_LABELS[lower] ?? trimmed;
}

export function replaceRawDeadlineCodesInText(text: string): string {
  if (!text) return text;
  return text.replace(DEADLINE_CODE_TOKEN_REGEX, (match) => {
    const mapped = DEADLINE_CODE_LABELS[match.toLowerCase()];
    return mapped ?? match;
  });
}
