"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEMO_ADMIN_NOTIFS_KEY,
  DEMO_ADMIN_REQUESTS_KEY,
  DEMO_ADMIN_WANTED_KEY,
  initialDemoAdminNotifications,
  initialDemoAdminRequests,
  initialDemoWantedRequests,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../data/adminDemo";
import {
  DEMO_REQUESTS_STORAGE_KEY,
  initialDemoRequests,
  loadDemoItems,
  saveDemoItems,
} from "../data/clientDemo";
import {
  createWantedRequestApi,
  isApiConfigured,
  type ApiClientRequest,
  type ApiNotification,
  type ApiSupportedLanguage,
  type ApiWantedRequest,
} from "../lib/api";
import { useAuthSession } from "../lib/auth";
import { getFriendlyErrorMessage } from "../lib/friendlyError";
import { useTranslations } from "../lib/i18n";
import { extraTranslations, useExtraTranslations } from "../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

type WantedRequestTriggerProps = {
  variant?: "banner" | "empty" | "sidebar";
  nextPath: string;
};

type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

type TypeChoice = "house" | "apartment" | "land" | "car" | "other";
type PurposeChoice = "sale" | "rent" | "other";
type PlaceChoice =
  | "Addis Ababa"
  | "Harar"
  | "Dire Dawa"
  | "Adama"
  | "Hawassa"
  | "other";
type BudgetMode = "preset" | "custom" | "other";
type BedroomChoice = "1" | "2" | "3" | "4" | "5+" | "not_important" | "other";
type DeadlineQuickChoice =
  | "as_soon_as_possible"
  | "within_1_month"
  | "within_3_months"
  | "no_rush"
  | "other";

type BudgetPreset = {
  id: string;
  labelKey:
    | "saleUnder5M"
    | "sale5to15M"
    | "sale15to30M"
    | "saleOver30M"
    | "rentUnder25K"
    | "rent25to60K"
    | "rent60to120K"
    | "rentOver120K";
  maxBudget: number;
};

const SALE_BUDGET_PRESETS: readonly BudgetPreset[] = [
  { id: "saleUnder5M", labelKey: "saleUnder5M", maxBudget: 5000000 },
  { id: "sale5to15M", labelKey: "sale5to15M", maxBudget: 15000000 },
  { id: "sale15to30M", labelKey: "sale15to30M", maxBudget: 30000000 },
  { id: "saleOver30M", labelKey: "saleOver30M", maxBudget: 50000000 },
];

const RENT_BUDGET_PRESETS: readonly BudgetPreset[] = [
  { id: "rentUnder25K", labelKey: "rentUnder25K", maxBudget: 25000 },
  { id: "rent25to60K", labelKey: "rent25to60K", maxBudget: 60000 },
  { id: "rent60to120K", labelKey: "rent60to120K", maxBudget: 120000 },
  { id: "rentOver120K", labelKey: "rentOver120K", maxBudget: 250000 },
];

const PLACE_OPTIONS: readonly {
  value: PlaceChoice;
  labelKey: keyof (typeof extraTranslations)["English"]["wanted"]["places"];
}[] = [
  { value: "Addis Ababa", labelKey: "addisAbaba" },
  { value: "Harar", labelKey: "harar" },
  { value: "Dire Dawa", labelKey: "direDawa" },
  { value: "Adama", labelKey: "adama" },
  { value: "Hawassa", labelKey: "hawassa" },
  { value: "other", labelKey: "otherPlace" },
];

const DEADLINE_QUICK_OPTIONS: readonly {
  value: DeadlineQuickChoice;
  labelKey: keyof (typeof extraTranslations)["English"]["wanted"]["deadlineOptions"];
}[] = [
  { value: "as_soon_as_possible", labelKey: "asap" },
  { value: "within_1_month", labelKey: "oneMonth" },
  { value: "within_3_months", labelKey: "threeMonths" },
  { value: "no_rush", labelKey: "noRush" },
  { value: "other", labelKey: "other" },
];

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function buildDemoWantedRecord(params: {
  user: {
    id: string;
    full_name: string;
    email: string;
    phone?: string | null;
  } | null;
  propertyType: string;
  listingType: string;
  place: string;
  budget: number | null;
  budgetText: string | null;
  bedrooms: number | null;
  detailsText: string | null;
  deadlineDate: string | null;
  deadlineOption: string | null;
  message: string;
  language: ApiSupportedLanguage;
  fallbackClientName: string;
}): ApiWantedRequest {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  return {
    id: `demo-wanted-${nowMs}`,
    user_id: params.user?.id ?? "demo-preview-client",
    property_type: params.propertyType,
    listing_type: params.listingType,
    place: params.place,
    budget: params.budget,
    budget_text: params.budgetText,
    bedrooms: params.bedrooms,
    details_text: params.detailsText,
    deadline_date: params.deadlineDate,
    deadline_option: params.deadlineOption,
    message: params.message,
    language: params.language,
    client_name: params.user?.full_name ?? params.fallbackClientName,
    client_email: params.user?.email ?? "demo.client@mengistu.preview",
    client_phone: params.user?.phone ?? null,
    status: "open",
    created_at: nowIso,
    app_users: params.user
      ? {
          id: params.user.id,
          full_name: params.user.full_name,
          email: params.user.email,
          phone: params.user.phone ?? null,
        }
      : null,
  };
}

function buildDemoWantedClientRequest(params: {
  wanted: ApiWantedRequest;
  typeDisplay: string;
  purposeDisplay: string;
  placeDisplay: string;
  budgetDisplay: string;
  detailsDisplay: string;
  deadlineDisplay: string;
  message: string;
}): ApiClientRequest {
  const summaryLines = [
    `Wanted: ${params.typeDisplay} (${params.purposeDisplay})`,
    params.placeDisplay ? `Place: ${params.placeDisplay}` : "",
    params.budgetDisplay ? `Budget: ${params.budgetDisplay}` : "",
    params.detailsDisplay ? `Details: ${params.detailsDisplay}` : "",
    params.deadlineDisplay ? `Deadline: ${params.deadlineDisplay}` : "",
    params.message ? `Note: ${params.message}` : "",
  ].filter(Boolean);

  return {
    id: `demo-wreq-${Date.now()}`,
    user_id: params.wanted.user_id,
    listing_id: null,
    wanted_request_id: params.wanted.id,
    client_name: params.wanted.client_name ?? "Demo Preview Client",
    phone: params.wanted.client_phone || "Not provided",
    email: params.wanted.client_email ?? null,
    preferred_contact_method: params.wanted.client_phone ? "phone" : "email",
    request_type: "wanted",
    category: `${params.typeDisplay} (${params.purposeDisplay})`,
    location: params.placeDisplay || null,
    budget: params.budgetDisplay || null,
    preferred_date: null,
    preferred_time: null,
    deadline: params.wanted.deadline_date ?? null,
    message: summaryLines.join("\n"),
    status: "pending",
    admin_notes: null,
    created_at: params.wanted.created_at,
  };
}

function buildDemoAdminNotifRecord(params: {
  clientRequestId: string;
  clientName: string;
  typeDisplay: string;
  purposeDisplay: string;
  placeDisplay: string;
  deadlineDisplay: string;
  message: string;
}): ApiNotification {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const placePart = params.placeDisplay ? ` in ${params.placeDisplay}` : "";
  const deadlinePart = params.deadlineDisplay
    ? ` (${params.deadlineDisplay})`
    : "";
  const snippet = params.message ? `: "${params.message.slice(0, 120)}"` : "";
  return {
    id: `demo-anotif-${nowMs}`,
    user_id: "demo-preview-admin",
    type: "wanted_request",
    priority: "high",
    title: `New wanted request: ${params.typeDisplay} (${params.purposeDisplay})`,
    message: `${params.clientName} is looking for a ${params.typeDisplay}${placePart}${deadlinePart}${snippet}`,
    action_href: `/admin/requests/${params.clientRequestId}`,
    is_read: false,
    read_at: null,
    created_at: nowIso,
  };
}

export default function WantedRequestTrigger({
  variant = "banner",
  nextPath,
}: WantedRequestTriggerProps) {
  const session = useAuthSession();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const w = extra.wanted;

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<WizardStep>(1);

  // Step 1: Type
  const [typeChoice, setTypeChoice] = useState<TypeChoice | null>(null);
  const [typeOther, setTypeOther] = useState("");

  // Step 2: Sale or Rent
  const [purposeChoice, setPurposeChoice] = useState<PurposeChoice | null>(
    null,
  );
  const [purposeOther, setPurposeOther] = useState("");

  // Step 3: Place
  const [placeChoice, setPlaceChoice] = useState<PlaceChoice | null>(null);
  const [placeOther, setPlaceOther] = useState("");

  // Step 4: Budget
  const [budgetMode, setBudgetMode] = useState<BudgetMode | null>(null);
  const [budgetPresetId, setBudgetPresetId] = useState<string | null>(null);
  const [budgetCustomAmount, setBudgetCustomAmount] = useState("");
  const [budgetOtherText, setBudgetOtherText] = useState("");

  // Step 5: Bedrooms / details
  const [bedroomChoice, setBedroomChoice] = useState<BedroomChoice | null>(
    null,
  );
  const [bedroomOtherText, setBedroomOtherText] = useState("");

  // Step 6: Deadline
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineQuick, setDeadlineQuick] =
    useState<DeadlineQuickChoice | null>(null);
  const [deadlineOtherText, setDeadlineOtherText] = useState("");

  // Step 7: Optional short message
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isNonBedroomType =
    typeChoice === "land" || typeChoice === "car" || typeChoice === "other";
  const budgetPresets =
    purposeChoice === "rent" ? RENT_BUDGET_PRESETS : SALE_BUDGET_PRESETS;

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function resetWizardState() {
    setStep(1);
    setTypeChoice(null);
    setTypeOther("");
    setPurposeChoice(null);
    setPurposeOther("");
    setPlaceChoice(null);
    setPlaceOther("");
    setBudgetMode(null);
    setBudgetPresetId(null);
    setBudgetCustomAmount("");
    setBudgetOtherText("");
    setBedroomChoice(null);
    setBedroomOtherText("");
    setDeadlineDate("");
    setDeadlineQuick(null);
    setDeadlineOtherText("");
    setMessage("");
    setFormError(null);
    setSubmitted(false);
  }

  function openModal() {
    setFormError(null);
    setSubmitted(false);
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
    setFormError(null);
  }

  function handleSendAnother() {
    resetWizardState();
  }

  // Computed display + payload values
  const resolvedTypeValue =
    typeChoice === "other" ? typeOther.trim() : (typeChoice ?? "");
  const resolvedTypeDisplay =
    typeChoice === "other"
      ? typeOther.trim()
      : typeChoice
        ? w.types[typeChoice]
        : "";

  const resolvedPurposeValue =
    purposeChoice === "other" ? purposeOther.trim() : (purposeChoice ?? "");
  const resolvedPurposeDisplay =
    purposeChoice === "other"
      ? purposeOther.trim()
      : purposeChoice === "rent"
        ? w.rentLabel
        : purposeChoice === "sale"
          ? w.buySaleLabel
          : "";

  const resolvedPlaceValue =
    placeChoice === "other" ? placeOther.trim() : (placeChoice ?? "");
  const resolvedPlaceDisplay = (() => {
    if (placeChoice === "other") return placeOther.trim();
    const matched = PLACE_OPTIONS.find((p) => p.value === placeChoice);
    return matched ? w.places[matched.labelKey] : "";
  })();

  const selectedBudgetPreset =
    budgetPresets.find((p) => p.id === budgetPresetId) ?? null;

  const resolvedBudgetNum: number | null = (() => {
    if (budgetMode === "preset" && selectedBudgetPreset) {
      return selectedBudgetPreset.maxBudget;
    }
    if (budgetMode === "custom" && budgetCustomAmount.trim() !== "") {
      const n = Number(budgetCustomAmount.trim());
      return Number.isFinite(n) && n >= 0 ? n : null;
    }
    return null;
  })();

  const resolvedBudgetText: string | null = (() => {
    if (budgetMode === "preset" && selectedBudgetPreset) {
      return w.budgetRanges[selectedBudgetPreset.labelKey];
    }
    if (budgetMode === "custom" && resolvedBudgetNum !== null) {
      return `ETB ${resolvedBudgetNum.toLocaleString("en-US")}`;
    }
    if (budgetMode === "other" && budgetOtherText.trim()) {
      return budgetOtherText.trim();
    }
    return null;
  })();

  const resolvedBedroomsNum: number | null = (() => {
    if (bedroomChoice === "1") return 1;
    if (bedroomChoice === "2") return 2;
    if (bedroomChoice === "3") return 3;
    if (bedroomChoice === "4") return 4;
    if (bedroomChoice === "5+") return 5;
    return null;
  })();

  const resolvedDetailsText: string | null = (() => {
    if (bedroomChoice === "5+") return "5+";
    if (bedroomChoice === "not_important") return "not_important";
    if (bedroomChoice === "other") return bedroomOtherText.trim() || null;
    return null;
  })();

  const resolvedDetailsDisplay: string = (() => {
    if (bedroomChoice === "1") return w.bedroomOptions.one;
    if (bedroomChoice === "2") return w.bedroomOptions.two;
    if (bedroomChoice === "3") return w.bedroomOptions.three;
    if (bedroomChoice === "4") return w.bedroomOptions.four;
    if (bedroomChoice === "5+") return w.bedroomOptions.fivePlus;
    if (bedroomChoice === "not_important") return w.bedroomOptions.notImportant;
    if (bedroomChoice === "other") return bedroomOtherText.trim();
    return "";
  })();

  const resolvedDeadlineDate: string | null = deadlineDate.trim() || null;
  const resolvedDeadlineOption: string | null = (() => {
    if (resolvedDeadlineDate) return null;
    if (deadlineQuick === "other") return deadlineOtherText.trim() || null;
    return deadlineQuick;
  })();

  const resolvedDeadlineDisplay: string = (() => {
    if (resolvedDeadlineDate) return resolvedDeadlineDate;
    if (deadlineQuick === "other") return deadlineOtherText.trim();
    const matched = DEADLINE_QUICK_OPTIONS.find(
      (opt) => opt.value === deadlineQuick,
    );
    return matched ? w.deadlineOptions[matched.labelKey] : "";
  })();

  function validateCurrentStep(): boolean {
    setFormError(null);

    if (step === 1) {
      if (!typeChoice) {
        setFormError(w.validationSelectOption);
        return false;
      }
      if (typeChoice === "other" && !typeOther.trim()) {
        setFormError(w.validationOtherRequired);
        return false;
      }
      return true;
    }

    if (step === 2) {
      if (!purposeChoice) {
        setFormError(w.validationSelectOption);
        return false;
      }
      if (purposeChoice === "other" && !purposeOther.trim()) {
        setFormError(w.validationOtherRequired);
        return false;
      }
      return true;
    }

    if (step === 3) {
      if (!placeChoice) {
        setFormError(w.validationSelectOption);
        return false;
      }
      if (placeChoice === "other") {
        const trimmed = placeOther.trim();
        if (!trimmed) {
          setFormError(w.validationOtherRequired);
          return false;
        }
        if (trimmed.length > 120) {
          setFormError(w.validationPlaceTooLong);
          return false;
        }
      }
      return true;
    }

    if (step === 4) {
      if (!budgetMode) {
        setFormError(w.validationSelectOption);
        return false;
      }
      if (budgetMode === "preset" && !selectedBudgetPreset) {
        setFormError(w.validationSelectOption);
        return false;
      }
      if (budgetMode === "custom") {
        const raw = budgetCustomAmount.trim();
        const n = Number(raw);
        if (!raw || !Number.isFinite(n) || n < 0) {
          setFormError(w.validationBudgetInvalid);
          return false;
        }
      }
      if (budgetMode === "other" && !budgetOtherText.trim()) {
        setFormError(w.validationOtherRequired);
        return false;
      }
      return true;
    }

    if (step === 5) {
      if (!bedroomChoice) {
        setFormError(w.validationSelectOption);
        return false;
      }
      if (bedroomChoice === "other" && !bedroomOtherText.trim()) {
        setFormError(w.validationOtherRequired);
        return false;
      }
      return true;
    }

    if (step === 6) {
      if (deadlineDate.trim()) {
        if (!isValidIsoDate(deadlineDate.trim())) {
          setFormError(w.validationDeadlineDateInvalid);
          return false;
        }
        return true;
      }
      if (!deadlineQuick) {
        setFormError(w.validationDeadlineRequired);
        return false;
      }
      if (deadlineQuick === "other" && !deadlineOtherText.trim()) {
        setFormError(w.validationOtherRequired);
        return false;
      }
      return true;
    }

    if (step === 7) {
      if (message.trim().length > 2000) {
        setFormError(w.validationMessageTooLong);
        return false;
      }
      return true;
    }

    return true;
  }

  function handleNext() {
    if (!validateCurrentStep()) return;

    if (step === 4) {
      if (isNonBedroomType && bedroomChoice === null) {
        setBedroomChoice("not_important");
      }
      setStep(5);
      return;
    }

    if (step < 8) {
      setStep((step + 1) as WizardStep);
    }
  }

  function handleBack() {
    setFormError(null);
    if (step > 1) {
      setStep((step - 1) as WizardStep);
    }
  }

  async function handleFinalSend() {
    setFormError(null);
    const trimmedMessage = message.trim();
    if (trimmedMessage.length > 2000) {
      setFormError(w.validationMessageTooLong);
      return;
    }

    setSubmitting(true);

    if (session.isDemoMode || !isApiConfigured()) {
      const currentWanted = loadAdminDemoData<ApiWantedRequest[]>(
        DEMO_ADMIN_WANTED_KEY,
        initialDemoWantedRequests,
      );
      const user = session.user;
      const newWanted = buildDemoWantedRecord({
        user,
        propertyType: resolvedTypeValue,
        listingType: resolvedPurposeValue,
        place: resolvedPlaceValue,
        budget: resolvedBudgetNum,
        budgetText: resolvedBudgetText,
        bedrooms: resolvedBedroomsNum,
        detailsText: resolvedDetailsText,
        deadlineDate: resolvedDeadlineDate,
        deadlineOption: resolvedDeadlineOption,
        message: trimmedMessage,
        language,
        fallbackClientName: extra.messages.demoClientFallback,
      });
      saveAdminDemoData(DEMO_ADMIN_WANTED_KEY, [newWanted, ...currentWanted]);

      const linkedClientRequest = buildDemoWantedClientRequest({
        wanted: newWanted,
        typeDisplay: resolvedTypeDisplay,
        purposeDisplay: resolvedPurposeDisplay,
        placeDisplay: resolvedPlaceDisplay,
        budgetDisplay: resolvedBudgetText ?? "",
        detailsDisplay: resolvedDetailsDisplay,
        deadlineDisplay: resolvedDeadlineDisplay,
        message: trimmedMessage,
      });

      const currentAdminRequests = loadAdminDemoData<ApiClientRequest[]>(
        DEMO_ADMIN_REQUESTS_KEY,
        initialDemoAdminRequests,
      );
      saveAdminDemoData(DEMO_ADMIN_REQUESTS_KEY, [
        linkedClientRequest,
        ...currentAdminRequests,
      ]);

      const currentClientRequests = loadDemoItems<ApiClientRequest>(
        DEMO_REQUESTS_STORAGE_KEY,
        initialDemoRequests,
      );
      saveDemoItems(DEMO_REQUESTS_STORAGE_KEY, [
        linkedClientRequest,
        ...currentClientRequests,
      ]);

      const currentAdminNotifs = loadAdminDemoData<ApiNotification[]>(
        DEMO_ADMIN_NOTIFS_KEY,
        initialDemoAdminNotifications,
      );
      const newAdminNotif = buildDemoAdminNotifRecord({
        clientRequestId: linkedClientRequest.id,
        clientName:
          newWanted.client_name ?? extra.messages.demoClientFallback,
        typeDisplay: resolvedTypeDisplay,
        purposeDisplay: resolvedPurposeDisplay,
        placeDisplay: resolvedPlaceDisplay,
        deadlineDisplay: resolvedDeadlineDisplay,
        message: trimmedMessage,
      });
      saveAdminDemoData(DEMO_ADMIN_NOTIFS_KEY, [
        newAdminNotif,
        ...currentAdminNotifs,
      ]);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("mengistu:notifications-changed"));
      }

      setSubmitting(false);
      setSubmitted(true);
      return;
    }

    try {
      await createWantedRequestApi({
        propertyType: resolvedTypeValue,
        listingType: resolvedPurposeValue,
        place: resolvedPlaceValue,
        budget: resolvedBudgetNum,
        budgetText: resolvedBudgetText,
        bedrooms: resolvedBedroomsNum,
        detailsText: resolvedDetailsText,
        deadlineDate: resolvedDeadlineDate,
        deadlineOption: resolvedDeadlineOption,
        message: trimmedMessage,
        language,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      setFormError(getFriendlyErrorMessage(err, language, "submitWanted"));
    } finally {
      setSubmitting(false);
    }
  }

  const loginHref = `/login?mode=login&next=${encodeURIComponent(nextPath)}`;
  const signupHref = `/login?mode=signup&next=${encodeURIComponent(nextPath)}`;

  const progressLabel =
    step <= 7
      ? `${w.stepWord} ${step} ${w.ofWord} 7`
      : w.reviewBadge;
  const progressPercent = step <= 7 ? (step / 7) * 100 : 100;

  return (
    <>
      {variant === "empty" ? (
        <div className="mt-6 border-t border-white/10 pt-6">
          <p className="text-sm font-bold text-white">{w.ctaHeading}</p>
          <p className="mt-1.5 text-xs leading-5 text-gray-300 sm:text-sm">
            {w.ctaSubtitle}
          </p>
          <button
            type="button"
            onClick={openModal}
            className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-red-400/45 bg-red-600/20 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-red-600/35"
          >
            {w.ctaHeading}
          </button>
        </div>
      ) : variant === "sidebar" ? (
        <div className="mt-6 border-t border-white/10 pt-6">
          <p className="text-sm font-bold text-white">{w.ctaHeading}</p>
          <p className="mt-1.5 text-xs leading-5 text-gray-300">
            {w.ctaSubtitle}
          </p>
          <button
            type="button"
            onClick={openModal}
            className="mt-4 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-center text-sm font-bold text-white transition hover:border-red-400/60 hover:bg-white/15"
          >
            {w.ctaHeading}
          </button>
        </div>
      ) : (
        <div className="mt-12 flex flex-col gap-5 rounded-3xl border border-white/15 bg-white/[0.05] p-6 shadow-[0_16px_50px_rgba(0,0,0,0.38)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
              {w.modalEyebrow}
            </p>
            <h2 className="font-heading mt-1.5 text-xl font-black text-white sm:text-2xl">
              {w.ctaHeading}
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-200">
              {w.ctaSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full px-7 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(226,34,39,0.32)] transition hover:brightness-110"
            style={{
              background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
            }}
          >
            {w.openFormBtn}
          </button>
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wanted-modal-title"
          onClick={closeModal}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-lg rounded-3xl border border-white/15 bg-[#12141b] p-6 text-white shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                  {w.modalEyebrow}
                </p>
                <h2
                  id="wanted-modal-title"
                  className="font-heading mt-1.5 text-2xl font-black text-white"
                >
                  {w.modalTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label={w.closeBtn}
                className="shrink-0 cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-gray-200 transition hover:bg-white/15"
              >
                {w.closeBtn}
              </button>
            </div>

            {session.status === "loading" ? (
              <div className="py-10 text-center text-sm text-gray-300">
                {t.common.loading}
              </div>
            ) : session.status !== "authenticated" ? (
              <div className="mt-6 space-y-5">
                <div className="rounded-2xl border border-white/10 bg-black/35 p-5">
                  <p className="text-base font-bold text-white">
                    {w.signInTitle}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-gray-300">
                    {w.signInBody}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={loginHref}
                    className="flex min-h-[46px] flex-1 items-center justify-center rounded-full px-6 py-3 text-center text-sm font-bold text-white transition hover:brightness-110"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                    }}
                  >
                    {w.signInBtn}
                  </Link>
                  <Link
                    href={signupHref}
                    className="flex min-h-[46px] flex-1 items-center justify-center rounded-full border border-white/20 bg-white/10 px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-white/20"
                  >
                    {w.createAccountBtn}
                  </Link>
                </div>
              </div>
            ) : submitted ? (
              <div className="mt-6 space-y-5">
                <div
                  role="status"
                  className="rounded-2xl border border-emerald-400/35 bg-emerald-950/50 p-5 text-sm leading-6 text-emerald-100"
                >
                  {w.confirmationMessage}
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleSendAnother}
                    className="min-h-[44px] cursor-pointer rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    {w.sendAnotherBtn}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="min-h-[44px] cursor-pointer rounded-full px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                    }}
                  >
                    {w.closeBtn}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {/* Progress Indicator */}
                <div data-testid="wanted-wizard-progress">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-300">
                    <span>{progressLabel}</span>
                    <span className="tabular-nums text-gray-400">
                      {Math.round(progressPercent)}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progressPercent}%`,
                        background: `linear-gradient(90deg, ${colors.brightRed}, ${colors.mainRed})`,
                      }}
                    />
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-100"
                  >
                    {formError}
                  </div>
                )}

                {/* Step 1: Type */}
                {step === 1 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold text-white">
                      {w.step1Question}
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {(
                        ["house", "apartment", "land", "car", "other"] as const
                      ).map((opt) => {
                        const active = typeChoice === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setTypeChoice(opt);
                              setFormError(null);
                            }}
                            className={`min-h-[48px] cursor-pointer rounded-xl border px-3.5 py-2.5 text-sm font-bold transition ${
                              active
                                ? "border-[#E22227] bg-[#E22227]/25 text-white"
                                : "border-white/15 bg-black/40 text-gray-200 hover:bg-white/10"
                            }`}
                          >
                            {w.types[opt]}
                          </button>
                        );
                      })}
                    </div>

                    {typeChoice === "other" && (
                      <input
                        type="text"
                        maxLength={120}
                        value={typeOther}
                        onChange={(e) => setTypeOther(e.target.value)}
                        placeholder={w.otherInputPlaceholder}
                        autoFocus
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-red-400/50 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-400"
                      />
                    )}
                  </div>
                )}

                {/* Step 2: Sale or Rent */}
                {step === 2 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold text-white">
                      {w.step2Question}
                    </h3>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {(
                        [
                          { key: "sale", label: w.buySaleLabel },
                          { key: "rent", label: w.rentLabel },
                          { key: "other", label: w.otherOption },
                        ] as const
                      ).map((opt) => {
                        const active = purposeChoice === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              if (purposeChoice !== opt.key) {
                                // Clear preset budget when switching between sale and rent so ranges stay accurate
                                if (budgetMode === "preset") {
                                  setBudgetMode(null);
                                  setBudgetPresetId(null);
                                }
                              }
                              setPurposeChoice(opt.key);
                              setFormError(null);
                            }}
                            className={`min-h-[48px] cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                              active
                                ? "border-[#E22227] bg-[#E22227]/25 text-white"
                                : "border-white/15 bg-black/40 text-gray-200 hover:bg-white/10"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {purposeChoice === "other" && (
                      <input
                        type="text"
                        maxLength={120}
                        value={purposeOther}
                        onChange={(e) => setPurposeOther(e.target.value)}
                        placeholder={w.otherInputPlaceholder}
                        autoFocus
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-red-400/50 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-400"
                      />
                    )}
                  </div>
                )}

                {/* Step 3: Where */}
                {step === 3 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold text-white">
                      {w.step3Question}
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {PLACE_OPTIONS.map((opt) => {
                        const active = placeChoice === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setPlaceChoice(opt.value);
                              setFormError(null);
                            }}
                            className={`min-h-[48px] cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                              active
                                ? "border-[#E22227] bg-[#E22227]/25 text-white"
                                : "border-white/15 bg-black/40 text-gray-200 hover:bg-white/10"
                            }`}
                          >
                            {w.places[opt.labelKey]}
                          </button>
                        );
                      })}
                    </div>

                    {placeChoice === "other" && (
                      <input
                        type="text"
                        maxLength={120}
                        value={placeOther}
                        onChange={(e) => setPlaceOther(e.target.value)}
                        placeholder={w.placePlaceholder}
                        autoFocus
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-red-400/50 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-400"
                      />
                    )}
                  </div>
                )}

                {/* Step 4: Budget (ETB ranges + custom ETB + Other) */}
                {step === 4 && (
                  <div className="space-y-3.5">
                    <h3 className="text-lg font-extrabold text-white">
                      {w.step4Question}
                    </h3>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {budgetPresets.map((preset) => {
                        const active =
                          budgetMode === "preset" &&
                          budgetPresetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setBudgetMode("preset");
                              setBudgetPresetId(preset.id);
                              setBudgetCustomAmount("");
                              setBudgetOtherText("");
                              setFormError(null);
                            }}
                            className={`min-h-[46px] cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-bold transition sm:text-sm ${
                              active
                                ? "border-[#E22227] bg-[#E22227]/25 text-white"
                                : "border-white/15 bg-black/40 text-gray-200 hover:bg-white/10"
                            }`}
                          >
                            {w.budgetRanges[preset.labelKey]}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label
                        htmlFor="wanted-custom-budget"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                      >
                        {w.step4CustomAmountLabel}
                      </label>
                      <input
                        id="wanted-custom-budget"
                        type="number"
                        min="0"
                        step="any"
                        value={budgetCustomAmount}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBudgetCustomAmount(val);
                          if (val.trim() !== "") {
                            setBudgetMode("custom");
                            setBudgetPresetId(null);
                            setBudgetOtherText("");
                          } else if (budgetMode === "custom") {
                            setBudgetMode(null);
                          }
                          setFormError(null);
                        }}
                        placeholder={w.step4CustomAmountPlaceholder}
                        className={`mt-1.5 min-h-[44px] w-full rounded-xl border px-3.5 py-2 text-sm tabular-nums text-white placeholder:text-gray-500 outline-none focus:border-red-400 ${
                          budgetMode === "custom"
                            ? "border-[#E22227] bg-[#E22227]/15"
                            : "border-white/15 bg-black/45"
                        }`}
                      />
                    </div>

                    <div>
                      <button
                        type="button"
                        aria-pressed={budgetMode === "other"}
                        onClick={() => {
                          setBudgetMode("other");
                          setBudgetPresetId(null);
                          setBudgetCustomAmount("");
                          setFormError(null);
                        }}
                        className={`min-h-[44px] w-full cursor-pointer rounded-xl border px-4 py-2 text-sm font-bold transition ${
                          budgetMode === "other"
                            ? "border-[#E22227] bg-[#E22227]/25 text-white"
                            : "border-white/15 bg-black/40 text-gray-200 hover:bg-white/10"
                        }`}
                      >
                        {w.otherOption}
                      </button>

                      {budgetMode === "other" && (
                        <input
                          type="text"
                          maxLength={160}
                          value={budgetOtherText}
                          onChange={(e) => setBudgetOtherText(e.target.value)}
                          placeholder={w.otherInputPlaceholder}
                          autoFocus
                          className="mt-2 min-h-[44px] w-full rounded-xl border border-red-400/50 bg-black/50 px-3.5 py-2 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-400"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Step 5: Bedrooms / details */}
                {step === 5 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold text-white">
                      {w.step5Question}
                    </h3>

                    {isNonBedroomType && (
                      <p className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-gray-200">
                        {w.step5NotImportantHint}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {isNonBedroomType && (
                        <button
                          type="button"
                          aria-pressed={bedroomChoice === "not_important"}
                          onClick={() => {
                            setBedroomChoice("not_important");
                            setFormError(null);
                          }}
                          className={`col-span-2 min-h-[48px] cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-bold transition sm:col-span-3 ${
                            bedroomChoice === "not_important"
                              ? "border-[#E22227] bg-[#E22227]/25 text-white"
                              : "border-white/25 bg-white/10 text-white hover:bg-white/15"
                          }`}
                        >
                          {w.bedroomOptions.notImportant}
                        </button>
                      )}

                      {(
                        [
                          { value: "1", label: w.bedroomOptions.one },
                          { value: "2", label: w.bedroomOptions.two },
                          { value: "3", label: w.bedroomOptions.three },
                          { value: "4", label: w.bedroomOptions.four },
                          { value: "5+", label: w.bedroomOptions.fivePlus },
                          ...(isNonBedroomType
                            ? []
                            : [
                                {
                                  value: "not_important" as const,
                                  label: w.bedroomOptions.notImportant,
                                },
                              ]),
                          { value: "other", label: w.bedroomOptions.other },
                        ] as const
                      ).map((opt) => {
                        const active = bedroomChoice === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setBedroomChoice(opt.value);
                              setFormError(null);
                            }}
                            className={`min-h-[46px] cursor-pointer rounded-xl border px-3 py-2 text-sm font-bold transition ${
                              active
                                ? "border-[#E22227] bg-[#E22227]/25 text-white"
                                : "border-white/15 bg-black/40 text-gray-200 hover:bg-white/10"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {bedroomChoice === "other" && (
                      <input
                        type="text"
                        maxLength={200}
                        value={bedroomOtherText}
                        onChange={(e) => setBedroomOtherText(e.target.value)}
                        placeholder={w.bedroomsPlaceholder}
                        autoFocus
                        className="mt-2 min-h-[44px] w-full rounded-xl border border-red-400/50 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-400"
                      />
                    )}
                  </div>
                )}

                {/* Step 6: Deadline ("By when do you need it?") */}
                {step === 6 && (
                  <div className="space-y-3.5">
                    <h3 className="text-lg font-extrabold text-white">
                      {w.step6Question}
                    </h3>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="wanted-deadline-date"
                          className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                        >
                          {w.step6DateLabel}
                        </label>
                        {deadlineDate && (
                          <button
                            type="button"
                            onClick={() => setDeadlineDate("")}
                            className="cursor-pointer text-xs font-bold text-red-300 underline hover:text-red-200"
                          >
                            {w.step6ClearDateBtn}
                          </button>
                        )}
                      </div>
                      <input
                        id="wanted-deadline-date"
                        type="date"
                        value={deadlineDate}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDeadlineDate(val);
                          if (val.trim()) {
                            setDeadlineQuick(null);
                            setDeadlineOtherText("");
                          }
                          setFormError(null);
                        }}
                        className={`mt-1.5 min-h-[44px] w-full rounded-xl border px-3.5 py-2 text-sm text-white outline-none focus:border-red-400 [color-scheme:dark] ${
                          deadlineDate
                            ? "border-[#E22227] bg-[#E22227]/15"
                            : "border-white/15 bg-black/45"
                        }`}
                      />
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-300">
                        {w.step6QuickLabel}
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {DEADLINE_QUICK_OPTIONS.map((opt) => {
                          const active =
                            !deadlineDate && deadlineQuick === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                setDeadlineDate("");
                                setDeadlineQuick(opt.value);
                                setFormError(null);
                              }}
                              className={`min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-bold transition sm:text-sm ${
                                active
                                  ? "border-[#E22227] bg-[#E22227]/25 text-white"
                                  : "border-white/15 bg-black/40 text-gray-200 hover:bg-white/10"
                              }`}
                            >
                              {w.deadlineOptions[opt.labelKey]}
                            </button>
                          );
                        })}
                      </div>

                      {!deadlineDate && deadlineQuick === "other" && (
                        <input
                          type="text"
                          maxLength={160}
                          value={deadlineOtherText}
                          onChange={(e) => setDeadlineOtherText(e.target.value)}
                          placeholder={w.otherInputPlaceholder}
                          autoFocus
                          className="mt-2 min-h-[44px] w-full rounded-xl border border-red-400/50 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-400"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Step 7: Optional short message */}
                {step === 7 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-extrabold text-white">
                      {w.step7Question}
                    </h3>
                    <p className="text-xs text-gray-300">{w.step7OptionalHint}</p>
                    <div>
                      <label htmlFor="wanted-message" className="sr-only">
                        {w.messageLabel}
                      </label>
                      <textarea
                        id="wanted-message"
                        rows={4}
                        maxLength={2000}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={w.messagePlaceholder}
                        className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-400"
                      />
                    </div>
                  </div>
                )}

                {/* Step 8: Review Screen */}
                {step === 8 && (
                  <div className="space-y-3" data-testid="wanted-wizard-review">
                    <div>
                      <h3 className="text-lg font-extrabold text-white">
                        {w.reviewHeading}
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-300">
                        {w.reviewSubtitle}
                      </p>
                    </div>

                    <dl className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-black/35 px-4 py-1 text-sm">
                      <div className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="text-xs font-semibold text-gray-400">
                          {w.reviewLabels.type}
                        </dt>
                        <dd className="text-right font-bold text-white">
                          {resolvedTypeDisplay}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="text-xs font-semibold text-gray-400">
                          {w.reviewLabels.purpose}
                        </dt>
                        <dd className="text-right font-bold text-white">
                          {resolvedPurposeDisplay}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="text-xs font-semibold text-gray-400">
                          {w.reviewLabels.place}
                        </dt>
                        <dd className="text-right font-bold text-white">
                          {resolvedPlaceDisplay}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="text-xs font-semibold text-gray-400">
                          {w.reviewLabels.budget}
                        </dt>
                        <dd className="text-right font-bold tabular-nums text-white">
                          {resolvedBudgetText}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="text-xs font-semibold text-gray-400">
                          {w.reviewLabels.details}
                        </dt>
                        <dd className="text-right font-bold text-white">
                          {resolvedDetailsDisplay}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 py-2.5">
                        <dt className="text-xs font-semibold text-gray-400">
                          {w.reviewLabels.deadline}
                        </dt>
                        <dd className="text-right font-bold tabular-nums text-white">
                          {resolvedDeadlineDisplay}
                        </dd>
                      </div>
                      <div className="py-2.5">
                        <dt className="text-xs font-semibold text-gray-400">
                          {w.reviewLabels.message}
                        </dt>
                        <dd className="mt-1 text-sm text-gray-100">
                          {message.trim() ? (
                            message.trim()
                          ) : (
                            <span className="italic text-gray-400">
                              {w.reviewNone}
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {/* Wizard Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={step === 1 ? closeModal : handleBack}
                    disabled={submitting}
                    className="min-h-[44px] cursor-pointer rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-bold text-gray-200 transition hover:bg-white/15 disabled:opacity-50"
                  >
                    {step === 1 ? w.cancelBtn : w.backBtn}
                  </button>

                  {step < 8 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="min-h-[44px] cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(226,34,39,0.32)] transition hover:brightness-110"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                      }}
                    >
                      {step === 7 ? w.reviewBtn : w.nextBtn}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinalSend}
                      disabled={submitting}
                      className="min-h-[44px] cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(226,34,39,0.32)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                      }}
                    >
                      {submitting ? w.submittingBtn : w.submitBtn}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
