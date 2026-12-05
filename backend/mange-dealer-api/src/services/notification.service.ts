import { isSupabaseConfigured, supabase } from "../config/supabase";
import {
  extractMissingColumnName,
  extractNotNullColumnName,
  isCheckConstraintError,
  isMissingColumnError,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";
import {
  doesWantedRequestMatchListing,
  normalizeListingTypeToWantedType,
  normalizeSupportedLanguage,
  type PublishListingMatchInput,
  type SupportedLanguage,
  type WantedRequestMatchInput,
} from "../utils/wantedMatching";

export type NotificationPriority = "low" | "medium" | "high";

export type CreateNotificationInput = {
  userId: string;
  type: string;
  priority?: NotificationPriority;
  title: string;
  message: string;
  actionHref?: string | null;
};

export type CreateNotificationResult = {
  created: boolean;
  error?: string;
};

const OPTIONAL_NOTIFICATION_COLUMNS = new Set([
  "priority",
  "action_href",
  "is_read",
  "read_at",
  "notification_type",
  "body",
  "category",
  "content",
  "link",
  "url",
  "subject",
  "heading",
  "recipient_id",
  "target_user_id",
  "status",
]);

// Cache schema quirks learned at runtime so every insert after startup succeeds on the first attempt.
// Include `notification_type` by default because the live Supabase `notifications` table requires it NOT NULL.
const unsupportedNotificationColumns = new Set<string>();
const learnedLegacyRequiredColumns = new Set<string>(["notification_type"]);
let omitPriorityOnCheckViolation = false;

function fillLegacyNotNullColumn(
  row: Record<string, unknown>,
  columnName: string,
): boolean {
  const lower = columnName.toLowerCase();

  if (lower === "notification_type" || lower === "category" || lower === "kind") {
    row[columnName] = typeof row.type === "string" && row.type ? row.type : "system";
    return true;
  }

  if (lower === "body" || lower === "content" || lower === "description") {
    row[columnName] = typeof row.message === "string" ? row.message : "";
    return true;
  }

  if (lower === "subject" || lower === "heading") {
    row[columnName] = typeof row.title === "string" ? row.title : "Notification";
    return true;
  }

  if (lower === "link" || lower === "url") {
    row[columnName] =
      typeof row.action_href === "string" && row.action_href
        ? row.action_href
        : "/dashboard";
    return true;
  }

  if (lower === "recipient_id" || lower === "target_user_id") {
    row[columnName] = row.user_id;
    return true;
  }

  if (lower === "status") {
    row[columnName] = "unread";
    return true;
  }

  return false;
}

function buildNotificationRow(input: {
  userId: string;
  type: string;
  priority: NotificationPriority;
  title: string;
  message: string;
  actionHref: string | null;
}): Record<string, unknown> {
  const safeType = input.type || "system";
  const row: Record<string, unknown> = {
    user_id: input.userId,
    type: safeType,
    priority: input.priority,
    title: input.title.trim().slice(0, 200),
    message: input.message.trim().slice(0, 2000),
    action_href: input.actionHref,
    is_read: false,
  };

  for (const col of learnedLegacyRequiredColumns) {
    if (!unsupportedNotificationColumns.has(col)) {
      fillLegacyNotNullColumn(row, col);
    }
  }

  for (const col of unsupportedNotificationColumns) {
    delete row[col];
  }

  if (omitPriorityOnCheckViolation) {
    delete row.priority;
  }

  return row;
}

async function insertNotificationRows(
  rows: Record<string, unknown>[],
  context: string,
): Promise<CreateNotificationResult> {
  let workingRows = rows.map((row) => ({ ...row }));
  let lastErrorMessage: string | undefined;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const { error } = await supabase.from("notifications").insert(workingRows);
    if (!error) {
      return { created: true };
    }

    lastErrorMessage = error.message || "Could not insert notification.";

    // 1) Missing optional column on an environment lacking it -> cache & strip & retry
    const missingCol = extractMissingColumnName(error);
    if (
      missingCol &&
      OPTIONAL_NOTIFICATION_COLUMNS.has(missingCol) &&
      workingRows.some((row) =>
        Object.prototype.hasOwnProperty.call(row, missingCol),
      )
    ) {
      unsupportedNotificationColumns.add(missingCol);
      learnedLegacyRequiredColumns.delete(missingCol);
      workingRows = workingRows.map((row) => {
        const copy = { ...row };
        delete copy[missingCol];
        return copy;
      });
      continue;
    }

    // 2) Legacy NOT NULL column on an older live Supabase table (23502) -> cache, populate & retry
    const notNullCol = extractNotNullColumnName(error);
    if (notNullCol) {
      let populated = false;
      workingRows = workingRows.map((row) => {
        const copy = { ...row };
        if (fillLegacyNotNullColumn(copy, notNullCol)) {
          populated = true;
        }
        return copy;
      });
      if (populated) {
        learnedLegacyRequiredColumns.add(notNullCol);
        console.warn(
          `[supabase:${context}] Live notifications table requires legacy NOT NULL column "${notNullCol}". Retrying with mapped value.`,
        );
        continue;
      }
    }

    // 3) Legacy CHECK constraint violation (23514) on priority or type -> normalize & retry
    if (isCheckConstraintError(error)) {
      const msg = String(error.message ?? "").toLowerCase();
      if (
        msg.includes("priority") &&
        workingRows.some((row) =>
          Object.prototype.hasOwnProperty.call(row, "priority"),
        )
      ) {
        omitPriorityOnCheckViolation = true;
        workingRows = workingRows.map((row) => {
          const copy = { ...row };
          delete copy.priority;
          return copy;
        });
        continue;
      }
      if (
        msg.includes("type") &&
        workingRows.some(
          (row) =>
            row.type !== "system" ||
            (Object.prototype.hasOwnProperty.call(row, "notification_type") &&
              row.notification_type !== "system"),
        )
      ) {
        workingRows = workingRows.map((row) => ({
          ...row,
          type: "system",
          ...(Object.prototype.hasOwnProperty.call(row, "notification_type")
            ? { notification_type: "system" }
            : {}),
        }));
        continue;
      }
    }

    logSupabaseError(context, error);
    return { created: false, error: lastErrorMessage };
  }

  return {
    created: false,
    error: lastErrorMessage ?? "Could not create notification.",
  };
}

export async function createNotification(
  input: CreateNotificationInput,
): Promise<CreateNotificationResult> {
  if (!isSupabaseConfigured()) {
    return { created: false, error: "Supabase is not configured." };
  }

  if (!input.userId || !input.title.trim() || !input.message.trim()) {
    return { created: false, error: "Notification recipient, title, and message are required." };
  }

  return insertNotificationRows(
    [
      buildNotificationRow({
        userId: input.userId,
        type: input.type || "system",
        priority: input.priority ?? "medium",
        title: input.title,
        message: input.message,
        actionHref: input.actionHref ?? null,
      }),
    ],
    "notifications.create",
  );
}

export async function notifyActiveAdmins(
  input: Omit<CreateNotificationInput, "userId"> & { excludeUserId?: string },
): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  const { data: admins, error } = await supabase
    .from("app_users")
    .select("id")
    .eq("role", "admin")
    .eq("is_active", true);

  if (error || !admins || admins.length === 0) {
    if (error) {
      logSupabaseError("notifications.lookup_admins", error);
    }
    return;
  }

  const rows = admins
    .filter((admin) => admin.id !== input.excludeUserId)
    .map((admin) =>
      buildNotificationRow({
        userId: admin.id,
        type: input.type || "system",
        priority: input.priority ?? "medium",
        title: input.title,
        message: input.message,
        actionHref: input.actionHref ?? null,
      }),
    );

  if (rows.length === 0) {
    return;
  }

  await insertNotificationRows(rows, "notifications.notify_admins");
}

function localizedTypeLabel(
  normalizedType: string,
  listingType: "sale" | "rent",
  language: SupportedLanguage,
): string {
  const typeNames: Record<SupportedLanguage, Record<string, string>> = {
    English: {
      house: "House",
      apartment: "Apartment",
      land: "Land",
      car: "Car",
      hall: "Hall",
      "guest house": "Guest House",
    },
    "Afaan Oromo": {
      house: "Mana",
      apartment: "Apaartimaantii",
      land: "Lafa",
      car: "Konkolaataa",
      hall: "Galma",
      "guest house": "Mana Keessummootaa",
    },
    አማርኛ: {
      house: "ቤት",
      apartment: "አፓርታማ",
      land: "መሬት",
      car: "መኪና",
      hall: "አዳራሽ",
      "guest house": "የእንግዳ ማረፊያ",
    },
  };

  const saleRentNames: Record<SupportedLanguage, Record<"sale" | "rent", string>> = {
    English: { sale: "For Sale", rent: "For Rent" },
    "Afaan Oromo": { sale: "Gurgurtaaf", rent: "Kiraaf" },
    አማርኛ: { sale: "ለሽያጭ", rent: "ለኪራይ" },
  };

  const key = normalizedType.toLowerCase();
  const baseName =
    typeNames[language]?.[key] ??
    (key ? key.charAt(0).toUpperCase() + key.slice(1) : "Property");
  const modeLabel = saleRentNames[language]?.[listingType] ?? listingType;
  return `${baseName} (${modeLabel})`;
}

function formatLocalizedPrice(
  price: number,
  currency: string,
  listingType: "sale" | "rent",
  language: SupportedLanguage,
): string {
  const safeCurrency = (currency || "ETB").trim() || "ETB";
  const amount = Number(price || 0).toLocaleString("en-US");
  const base = `${safeCurrency} ${amount}`;
  if (listingType !== "rent") return base;
  if (language === "Afaan Oromo") return `${base} / ji'aan`;
  if (language === "አማርኛ") return `${base} / በወር`;
  return `${base} / month`;
}

function buildNewListingNotificationCopy(
  listing: PublishListingMatchInput,
  language: SupportedLanguage,
  isWantedMatch: boolean,
): { title: string; message: string } {
  const normalizedType = normalizeListingTypeToWantedType(
    listing.category,
    listing.propertyType,
  );
  const typeLabel = localizedTypeLabel(
    normalizedType,
    listing.listingType,
    language,
  );
  const place = [listing.city, listing.region]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(", ");
  const priceLabel = formatLocalizedPrice(
    listing.price,
    listing.currency,
    listing.listingType,
    language,
  );

  if (language === "Afaan Oromo") {
    if (isWantedMatch) {
      return {
        title: `Tarreen haaraan gaaffii keessaniin wal-simu baheera: ${listing.title}`,
        message: `Qabeenyi haaraan gaaffii keessaniin wal-simu maxxanfameera: ${listing.title} — ${typeLabel}, Iddoo: ${place}, Gatii: ${priceLabel}.`,
      };
    }
    return {
      title: `Qabeenyi haaraan maxxanfameera: ${listing.title}`,
      message: `Qabeenyi haaraan maxxanfameera: ${listing.title} — ${typeLabel}, Iddoo: ${place}, Gatii: ${priceLabel}.`,
    };
  }

  if (language === "አማርኛ") {
    if (isWantedMatch) {
      return {
        title: `ከጠየቁት ጋር የሚመሳሰል አዲስ ንብረት ታትሟል: ${listing.title}`,
        message: `ከጠየቁት ጋር የሚመሳሰል አዲስ ንብረት ታትሟል: ${listing.title} — ${typeLabel}፣ ቦታ: ${place}፣ ዋጋ: ${priceLabel}።`,
      };
    }
    return {
      title: `አዲስ ንብረት ታትሟል: ${listing.title}`,
      message: `አዲስ ንብረት ታትሟል: ${listing.title} — ${typeLabel}፣ ቦታ: ${place}፣ ዋጋ: ${priceLabel}።`,
    };
  }

  if (isWantedMatch) {
    return {
      title: `New listing matches what you asked for: ${listing.title}`,
      message: `A new property was listed and matches what you asked for: ${listing.title} — ${typeLabel}, Place: ${place}, Price: ${priceLabel}.`,
    };
  }

  return {
    title: `New property listed: ${listing.title}`,
    message: `A new property was listed: ${listing.title} — ${typeLabel}, Place: ${place}, Price: ${priceLabel}.`,
  };
}

export async function notifyClientsOnNewListingPublish(
  listing: PublishListingMatchInput & { excludeUserId?: string | null },
): Promise<{ notifiedCount: number; matchedClientCount: number }> {
  if (!isSupabaseConfigured()) {
    return { notifiedCount: 0, matchedClientCount: 0 };
  }

  // 1) Load active wanted requests to detect client matches (resilient if table not migrated yet)
  const matchedUsers = new Map<string, SupportedLanguage>();
  const { data: wantedRows, error: wantedError } = await supabase
    .from("wanted_requests")
    .select(
      "id, user_id, property_type, listing_type, place, budget, bedrooms, language",
    )
    .eq("status", "open");

  if (wantedError) {
    if (!isMissingRelationError(wantedError)) {
      logSupabaseError("notifications.wanted_match_lookup", wantedError);
    }
  } else if (Array.isArray(wantedRows)) {
    for (const rawRow of wantedRows) {
      const wanted = rawRow as WantedRequestMatchInput;
      if (!wanted.user_id || wanted.user_id === listing.excludeUserId) {
        continue;
      }
      if (doesWantedRequestMatchListing(wanted, listing)) {
        if (!matchedUsers.has(wanted.user_id)) {
          matchedUsers.set(
            wanted.user_id,
            normalizeSupportedLanguage(wanted.language),
          );
        }
      }
    }
  }

  // 2) Load all active client users (role = 'client' — never admins)
  type ClientRow = { id: string; preferred_language?: string | null };
  let clients: ClientRow[] = [];

  const { data: clientsWithLang, error: clientsError } = await supabase
    .from("app_users")
    .select("id, preferred_language")
    .eq("role", "client")
    .eq("is_active", true);

  if (clientsError && isMissingColumnError(clientsError)) {
    const { data: basicClients, error: basicError } = await supabase
      .from("app_users")
      .select("id")
      .eq("role", "client")
      .eq("is_active", true);

    if (basicError) {
      logSupabaseError("notifications.lookup_clients", basicError);
      return { notifiedCount: 0, matchedClientCount: 0 };
    }
    clients = (basicClients ?? []) as ClientRow[];
  } else if (clientsError) {
    logSupabaseError("notifications.lookup_clients", clientsError);
    return { notifiedCount: 0, matchedClientCount: 0 };
  } else {
    clients = (clientsWithLang ?? []) as ClientRow[];
  }

  if (clients.length === 0) {
    return { notifiedCount: 0, matchedClientCount: 0 };
  }

  const actionHref = `/listings/${listing.listingId}`;
  const seenClientIds = new Set<string>();
  const rows: Record<string, unknown>[] = [];
  let matchedClientCount = 0;

  for (const client of clients) {
    if (!client.id || client.id === listing.excludeUserId) continue;
    if (seenClientIds.has(client.id)) continue;
    seenClientIds.add(client.id);

    const matchedLang = matchedUsers.get(client.id);
    const isMatch = Boolean(matchedLang);
    if (isMatch) {
      matchedClientCount += 1;
    }

    const effectiveLanguage = client.preferred_language
      ? normalizeSupportedLanguage(client.preferred_language)
      : matchedLang ?? "English";

    const copy = buildNewListingNotificationCopy(
      listing,
      effectiveLanguage,
      isMatch,
    );

    rows.push(
      buildNotificationRow({
        userId: client.id,
        type: isMatch ? "wanted_match" : "new_listing",
        priority: isMatch ? "high" : "medium",
        title: copy.title,
        message: copy.message,
        actionHref,
      }),
    );
  }

  if (rows.length === 0) {
    return { notifiedCount: 0, matchedClientCount: 0 };
  }

  let notifiedCount = 0;
  const CHUNK_SIZE = 200;
  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);
    const res = await insertNotificationRows(chunk, "notifications.new_listing");
    if (res.created) {
      notifiedCount += chunk.length;
    }
  }

  return { notifiedCount, matchedClientCount };
}
