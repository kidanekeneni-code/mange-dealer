"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import {
  DEMO_ADMIN_SETTINGS_KEY,
  initialDemoAdminSettings,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../../../data/adminDemo";
import {
  getPublicContactSettings,
  updateContactSettingsApi,
  type ApiContactFieldKey,
} from "../../../lib/api";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  darkRed: "#6C0102",
};

const CONTACT_FIELDS: {
  key: ApiContactFieldKey;
  label: string;
  placeholder: string;
  type: "text" | "email" | "url" | "textarea";
}[] = [
  { key: "phone", label: "Phone Number", placeholder: "+251 9XX XXX XXX", type: "text" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "+251 9XX XXX XXX", type: "text" },
  { key: "email", label: "Public Email", placeholder: "dealer@example.com", type: "email" },
  { key: "telegram", label: "Telegram", placeholder: "@mengistu_dealer", type: "text" },
  { key: "office_location", label: "Office Location", placeholder: "Addis Ababa, Ethiopia", type: "text" },
  { key: "working_hours", label: "Working Hours", placeholder: "Mon–Sat, 9:00 AM – 6:00 PM", type: "text" },
  { key: "facebook", label: "Facebook URL", placeholder: "https://facebook.com/...", type: "url" },
  { key: "instagram", label: "Instagram URL", placeholder: "https://instagram.com/...", type: "url" },
  { key: "tiktok", label: "TikTok URL", placeholder: "https://tiktok.com/...", type: "url" },
  { key: "youtube", label: "YouTube URL", placeholder: "https://youtube.com/...", type: "url" },
  {
    key: "short_note",
    label: "Public Contact Note",
    placeholder: "Direct contact note shown on /about/contact...",
    type: "textarea",
  },
];

const DEFAULT_PUBLISHED: ApiContactFieldKey[] = [
  "phone",
  "whatsapp",
  "email",
  "office_location",
  "working_hours",
];

type SettingsFormValues = Record<ApiContactFieldKey, string>;

const EMPTY_VALUES: SettingsFormValues = {
  phone: "",
  whatsapp: "",
  email: "",
  telegram: "",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  office_location: "",
  working_hours: "",
  short_note: "",
};

function AdminSettingsContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;
  const [reloadTick, setReloadTick] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedbackState, setFeedbackState] = useState<
    | {
        kind: "success";
        key: "settingsUpdatedDemo" | "settingsUpdatedSuccess";
      }
    | {
        kind: "error";
        error: unknown;
      }
    | null
  >(null);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${reloadTick}`;
  const [loadedKey, setLoadedKey] = useState("");
  const [loadRawError, setLoadRawError] = useState<unknown | null>(null);
  const [values, setValues] = useState<SettingsFormValues>(EMPTY_VALUES);
  const [publishedFields, setPublishedFields] =
    useState<ApiContactFieldKey[]>(DEFAULT_PUBLISHED);

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const demo = loadAdminDemoData(
          DEMO_ADMIN_SETTINGS_KEY,
          initialDemoAdminSettings,
        );
        const nextValues: SettingsFormValues = { ...EMPTY_VALUES };
        for (const f of CONTACT_FIELDS) {
          nextValues[f.key] = demo[f.key] ?? "";
        }
        setValues(nextValues);
        setPublishedFields(
          Array.isArray(demo.published_fields)
            ? demo.published_fields
            : DEFAULT_PUBLISHED,
        );
        setLoadRawError(null);
        setLoadedKey(requestKey);
      });
      return () => controller.abort();
    }

    getPublicContactSettings(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        const data = res.data ?? {};
        const nextValues: SettingsFormValues = { ...EMPTY_VALUES };
        const detectedPublished: ApiContactFieldKey[] = [];

        for (const f of CONTACT_FIELDS) {
          const val = data[f.key];
          if (typeof val === "string" && val.trim()) {
            nextValues[f.key] = val.trim();
            detectedPublished.push(f.key);
          }
        }

        setValues(nextValues);
        setPublishedFields(
          detectedPublished.length > 0 ? detectedPublished : DEFAULT_PUBLISHED,
        );
        setLoadRawError(null);
        setLoadedKey(requestKey);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoadRawError(err);
        setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [isDemoMode, requestKey]);

  const loading = loadedKey !== requestKey;
  const loadError = loadRawError
    ? getFriendlyErrorMessage(loadRawError, language, "loadSettings")
    : null;
  const feedback = feedbackState
    ? feedbackState.kind === "success"
      ? { kind: "success" as const, text: extra.messages[feedbackState.key] }
      : {
          kind: "error" as const,
          text: getFriendlyErrorMessage(
            feedbackState.error,
            language,
            "saveSettings",
          ),
        }
    : null;

  function togglePublished(field: ApiContactFieldKey) {
    setPublishedFields((prev) =>
      prev.includes(field)
        ? prev.filter((item) => item !== field)
        : [...prev, field],
    );
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedbackState(null);
    setSaving(true);

    // Only send published fields + publishedFields list
    const payload: Partial<Record<ApiContactFieldKey, string | null>> & {
      publishedFields: ApiContactFieldKey[];
    } = {
      publishedFields,
    };

    for (const f of CONTACT_FIELDS) {
      if (publishedFields.includes(f.key)) {
        payload[f.key] = values[f.key].trim() || null;
      }
    }

    if (isDemoMode) {
      const existing = loadAdminDemoData(
        DEMO_ADMIN_SETTINGS_KEY,
        initialDemoAdminSettings,
      );
      const updated = {
        ...existing,
        ...payload,
        published_fields: publishedFields,
        updated_at: new Date().toISOString(),
      };
      saveAdminDemoData(DEMO_ADMIN_SETTINGS_KEY, updated);
      setFeedbackState({
        kind: "success",
        key: "settingsUpdatedDemo",
      });
      setSaving(false);
      return;
    }

    try {
      const res = await updateContactSettingsApi(payload);
      if (Array.isArray(res.data?.published_fields)) {
        setPublishedFields(res.data.published_fields);
      }
      setFeedbackState({
        kind: "success",
        key: "settingsUpdatedSuccess",
      });
    } catch (err: unknown) {
      setFeedbackState({
        kind: "error",
        error: err,
      });
    } finally {
      setSaving(false);
    }
  }

  const publicPreviewEntries = CONTACT_FIELDS.filter(
    (f) => publishedFields.includes(f.key) && values[f.key].trim().length > 0,
  );

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-14">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.2), transparent 30%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.16), transparent 28%),
              linear-gradient(135deg, #08080a 0%, #171b22 56%, #350203 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.settingsEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.settingsHeading}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
                {copy.settingsSubtitlePrefix}{" "}
                <Link
                  href="/about/contact"
                  className="font-bold text-red-300 underline underline-offset-4 hover:text-white"
                >
                  /about/contact
                </Link>
                {copy.settingsSubtitleSuffix}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              {copy.reloadBtn}
            </button>
          </div>

          {loadError && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
            >
              <p className="text-sm text-red-100">{loadError}</p>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="cursor-pointer rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase text-white"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {feedback && (
            <div
              role={feedback.kind === "error" ? "alert" : "status"}
              className={`mt-6 rounded-2xl border px-5 py-3.5 text-sm ${
                feedback.kind === "error"
                  ? "border-red-400/40 bg-red-500/15 text-red-100"
                  : "border-emerald-400/35 bg-emerald-500/15 text-emerald-100"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <form
              onSubmit={handleSave}
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl sm:p-8"
            >
              <h2 className="font-heading text-2xl font-black">
                {copy.publishedEditorHeading}
              </h2>
              <p className="mt-1.5 text-xs text-gray-400">
                {copy.publishedEditorHint}
              </p>

              {loading ? (
                <div className="mt-6 space-y-3">
                  <div className="h-14 animate-pulse rounded-xl bg-white/10" />
                  <div className="h-14 animate-pulse rounded-xl bg-white/10" />
                  <div className="h-14 animate-pulse rounded-xl bg-white/10" />
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {CONTACT_FIELDS.map((field) => {
                    const isPublished = publishedFields.includes(field.key);
                    const fieldLabel =
                      copy.contactFieldLabels[field.key] ?? field.label;

                    return (
                      <div
                        key={field.key}
                        className={`rounded-xl border p-4 transition ${
                          isPublished
                            ? "border-white/15 bg-black/35"
                            : "border-white/5 bg-black/15 opacity-70"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor={`setting-${field.key}`}
                            className="text-xs font-black uppercase tracking-wider text-gray-200"
                          >
                            {fieldLabel}
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-gray-300">
                            <input
                              type="checkbox"
                              checked={isPublished}
                              onChange={() => togglePublished(field.key)}
                              className="h-4 w-4 accent-[#E22227]"
                            />
                            <span>
                              {isPublished ? copy.publishedLabel : copy.hiddenLabel}
                            </span>
                          </label>
                        </div>

                        {isPublished &&
                          (field.type === "textarea" ? (
                            <textarea
                              id={`setting-${field.key}`}
                              rows={3}
                              value={values[field.key]}
                              onChange={(e) =>
                                setValues((prev) => ({
                                  ...prev,
                                  [field.key]: e.target.value,
                                }))
                              }
                              placeholder={field.placeholder}
                              className="mt-2.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                            />
                          ) : (
                            <input
                              id={`setting-${field.key}`}
                              type={field.type}
                              value={values[field.key]}
                              onChange={(e) =>
                                setValues((prev) => ({
                                  ...prev,
                                  [field.key]: e.target.value,
                                }))
                              }
                              placeholder={field.placeholder}
                              className="mt-2.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                            />
                          ))}
                      </div>
                    );
                  })}

                  <button
                    type="submit"
                    disabled={saving}
                    className="mt-2 w-full rounded-xl px-6 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(226,34,39,0.28)] transition hover:brightness-110 disabled:opacity-50"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                    }}
                  >
                    {saving ? copy.savingSettings : copy.saveSettingsBtn}
                  </button>
                </div>
              )}
            </form>

            {/* Live Public Contact Page Preview */}
            <aside className="rounded-2xl border border-red-400/25 bg-red-500/10 p-6 backdrop-blur-xl sm:p-8">
              <p
                className="text-xs font-black uppercase tracking-[0.25em]"
                style={{ color: colors.brightRed }}
              >
                {copy.publicPreviewEyebrow}
              </p>
              <h2 className="font-heading mt-2 text-2xl font-black">
                {copy.publicPreviewHeading}
              </h2>
              <p className="mt-2 text-xs leading-5 text-gray-300">
                {copy.publicPreviewHint}
              </p>

              {publicPreviewEntries.length === 0 ? (
                <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-5 text-sm text-gray-300">
                  {copy.noPublishedPreview}
                </div>
              ) : (
                <dl className="mt-6 space-y-3">
                  {publicPreviewEntries.map((field) => (
                    <div
                      key={field.key}
                      className="rounded-xl border border-white/10 bg-black/35 p-4"
                    >
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-red-200">
                        {copy.contactFieldLabels[field.key] ?? field.label}
                      </dt>
                      <dd className="mt-1 break-words text-sm font-semibold text-white">
                        {values[field.key]}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <Link
                href="/about/contact"
                className="mt-6 block rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-center text-xs font-black uppercase tracking-wider text-white transition hover:bg-white/15"
              >
                {copy.openPublicContactBtn} →
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminAuthGuard>
      <AdminSettingsContent />
    </AdminAuthGuard>
  );
}
