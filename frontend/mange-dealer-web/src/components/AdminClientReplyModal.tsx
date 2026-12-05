"use client";

import { useEffect, useMemo, useState } from "react";
import {
  APPROVE_REASON_IDS,
  buildClientReplyEmail,
  EMAIL_COPY_BY_LANGUAGE,
  REJECT_REASON_IDS,
  type BuiltClientReply,
  type ReplyDecision,
  type ReplyMessageMode,
  type ReplyReasonId,
  type ReplyTargetContext,
} from "../lib/clientReplyEmail";
import { getFriendlyErrorMessage } from "../lib/friendlyError";
import { useExtraTranslations } from "../lib/i18nExtra";
import type { Language } from "../lib/language";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

const EMAIL_LANGUAGES: { value: Language; label: string }[] = [
  { value: "English", label: "English" },
  { value: "አማርኛ", label: "አማርኛ" },
  { value: "Afaan Oromo", label: "Afaan Oromo" },
];

export type ReplySendResult = {
  mode: "live" | "preview";
  emailTo: string | null;
  decision: ReplyDecision;
  language: Language;
  built: BuiltClientReply;
  statusUpdated: boolean;
  notificationCreated?: boolean;
};

type AdminClientReplyModalProps = {
  target: ReplyTargetContext | null;
  onClose: () => void;
  onSend: (payload: {
    target: ReplyTargetContext;
    decision: ReplyDecision;
    reasonId: ReplyReasonId;
    optionalNote: string;
    language: Language;
    messageMode: ReplyMessageMode;
    customMessage: string;
    built: BuiltClientReply;
  }) => Promise<ReplySendResult>;
};

export default function AdminClientReplyModal({
  target,
  onClose,
  onSend,
}: AdminClientReplyModalProps) {
  const { language: uiLanguage, extra } = useExtraTranslations();
  const copy = extra.adminReply;

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [decision, setDecision] = useState<ReplyDecision | null>(null);
  const [reasonId, setReasonId] = useState<ReplyReasonId | null>(null);
  const [optionalNote, setOptionalNote] = useState("");
  const [emailLanguage, setEmailLanguage] = useState<Language>(uiLanguage);
  const [messageMode, setMessageMode] = useState<ReplyMessageMode>("auto");
  const [customMessage, setCustomMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<ReplySendResult | null>(null);

  useEffect(() => {
    if (!target) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !sending) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [target, sending, onClose]);

  const reasonIds =
    decision === "reject" ? REJECT_REASON_IDS : APPROVE_REASON_IDS;

  const uiReasonStrings = EMAIL_COPY_BY_LANGUAGE[uiLanguage];

  const builtPreview = useMemo(() => {
    if (!target || !decision || !reasonId) return null;
    return buildClientReplyEmail({
      target,
      decision,
      reasonId,
      optionalNote,
      language: emailLanguage,
      messageMode,
      customMessage,
    });
  }, [
    target,
    decision,
    reasonId,
    optionalNote,
    emailLanguage,
    messageMode,
    customMessage,
  ]);

  if (!target) return null;

  const canGoNext =
    (step === 1 && decision !== null) ||
    (step === 2 && reasonId !== null) ||
    step === 3 ||
    (step === 4 &&
      (messageMode === "auto" || customMessage.trim().length > 0));

  function selectDecision(nextDecision: ReplyDecision) {
    setDecision(nextDecision);
    setReasonId(null);
    setOptionalNote("");
    setSendError(null);
  }

  function handleNext() {
    if (!canGoNext) return;
    setSendError(null);
    if (step < 5) {
      setStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5);
    }
  }

  function handleBack() {
    setSendError(null);
    if (step > 1) {
      setStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5);
    }
  }

  async function handleConfirmSend() {
    if (!target || !decision || !reasonId || !builtPreview) return;
    setSending(true);
    setSendError(null);
    try {
      const result = await onSend({
        target,
        decision,
        reasonId,
        optionalNote: optionalNote.trim(),
        language: emailLanguage,
        messageMode,
        customMessage: customMessage.trim(),
        built: builtPreview,
      });
      setSentResult(result);
    } catch (err: unknown) {
      setSendError(getFriendlyErrorMessage(err, uiLanguage, "sendReply"));
    } finally {
      setSending(false);
    }
  }

  const stepsMeta = [
    { num: 1, label: copy.step1Short },
    { num: 2, label: copy.step2Short },
    { num: 3, label: copy.step3Short },
    { num: 4, label: copy.step4Short },
    { num: 5, label: copy.step5Short },
  ] as const;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-client-reply-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
      onClick={() => {
        if (!sending) onClose();
      }}
    >
      <div
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-red-400/35 bg-[#101116] p-5 text-white shadow-[0_28px_90px_rgba(0,0,0,0.85)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="min-w-0">
            <p
              className="text-[11px] font-black uppercase tracking-[0.26em]"
              style={{ color: colors.brightRed }}
            >
              {copy.modalEyebrow}
            </p>
            <h2
              id="admin-client-reply-title"
              className="font-heading mt-1 truncate text-xl font-black text-white sm:text-2xl"
            >
              {copy.modalTitlePrefix} {target.clientName}
            </h2>
            <p className="mt-0.5 truncate text-xs text-gray-300">
              {target.listingTitle}
            </p>
          </div>

          <button
            type="button"
            aria-label={copy.cancelBtn}
            disabled={sending}
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-gray-300 transition hover:bg-white/15 hover:text-white disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        {/* Result Screen */}
        {sentResult ? (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              className={`rounded-2xl border p-5 ${
                sentResult.mode === "live"
                  ? "border-emerald-400/40 bg-emerald-500/15"
                  : "border-amber-400/40 bg-amber-500/15"
              }`}
            >
              <p
                className={`text-sm font-black ${
                  sentResult.mode === "live"
                    ? "text-emerald-200"
                    : "text-amber-200"
                }`}
              >
                {sentResult.mode === "live"
                  ? copy.sentLiveTitle
                  : copy.previewModeTitle}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-gray-100">
                {sentResult.mode === "live"
                  ? copy.sentLiveBody
                  : copy.previewModeBody}
              </p>
              <ul className="mt-3 space-y-1 text-xs text-gray-200">
                {sentResult.notificationCreated !== false && (
                  <li>• {copy.notifCreatedNote}</li>
                )}
                {sentResult.statusUpdated && (
                  <li>• {copy.statusUpdatedNote}</li>
                )}
              </ul>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/40 p-4 text-xs">
              <p className="text-gray-400">
                <strong className="text-gray-200">{copy.previewToLabel}:</strong>{" "}
                {sentResult.emailTo || copy.previewNoEmail}
              </p>
              <p className="mt-1 text-gray-400">
                <strong className="text-gray-200">
                  {copy.previewSubjectLabel}:
                </strong>{" "}
                {sentResult.built.subject}
              </p>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-white/10 bg-black/50 p-3 font-sans text-xs leading-5 text-gray-100">
                {sentResult.built.body}
              </pre>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-xl px-4 py-3 text-center text-sm font-black text-white transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {copy.doneBtn}
            </button>
          </div>
        ) : (
          <>
            {/* Step Progress Indicator */}
            <ol
              aria-label="Reply steps"
              className="mt-4 grid grid-cols-5 gap-1.5"
            >
              {stepsMeta.map((item) => {
                const isCurrent = step === item.num;
                const isDone = step > item.num;
                return (
                  <li
                    key={item.num}
                    className={`rounded-xl border px-2 py-2 text-center text-[10px] font-bold transition sm:text-xs ${
                      isCurrent
                        ? "border-red-400 bg-red-500/20 text-white"
                        : isDone
                          ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                          : "border-white/10 bg-white/[0.03] text-gray-400"
                    }`}
                  >
                    <span className="block font-black">{item.num}</span>
                    <span className="mt-0.5 block truncate">{item.label}</span>
                  </li>
                );
              })}
            </ol>

            {/* Step 1: Decision */}
            {step === 1 && (
              <div className="mt-5">
                <p className="text-sm font-black text-white sm:text-base">
                  {copy.step1Question}
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={decision === "approve"}
                    onClick={() => selectDecision("approve")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      decision === "approve"
                        ? "border-emerald-400 bg-emerald-500/20 text-white shadow-[0_0_24px_rgba(16,185,129,0.2)]"
                        : "border-white/15 bg-black/35 text-gray-200 hover:border-emerald-400/50 hover:bg-emerald-500/10"
                    }`}
                  >
                    <p className="font-heading text-lg font-black text-emerald-200">
                      ✓ {copy.approveChoice}
                    </p>
                    <p className="mt-1 text-xs text-gray-300">
                      {copy.approveChoiceHint}
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={decision === "reject"}
                    onClick={() => selectDecision("reject")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      decision === "reject"
                        ? "border-red-400 bg-red-500/25 text-white shadow-[0_0_24px_rgba(226,34,39,0.25)]"
                        : "border-white/15 bg-black/35 text-gray-200 hover:border-red-400/50 hover:bg-red-500/10"
                    }`}
                  >
                    <p className="font-heading text-lg font-black text-red-200">
                      ✕ {copy.rejectChoice}
                    </p>
                    <p className="mt-1 text-xs text-gray-300">
                      {copy.rejectChoiceHint}
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Reason */}
            {step === 2 && decision && (
              <div className="mt-5">
                <p className="text-sm font-black text-white sm:text-base">
                  {copy.step2Question}
                </p>
                <div className="mt-3.5 space-y-2">
                  {reasonIds.map((id) => {
                    const label =
                      decision === "approve"
                        ? uiReasonStrings.approveReasons[
                            id as keyof typeof uiReasonStrings.approveReasons
                          ].label
                        : uiReasonStrings.rejectReasons[
                            id as keyof typeof uiReasonStrings.rejectReasons
                          ].label;
                    const selected = reasonId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setReasonId(id)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-bold transition sm:text-sm ${
                          selected
                            ? "border-red-400 bg-red-500/20 text-white"
                            : "border-white/15 bg-black/35 text-gray-200 hover:border-white/30 hover:bg-white/10"
                        }`}
                      >
                        <span>{label}</span>
                        {selected && (
                          <span className="text-red-300 font-black">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {reasonId === "other" && (
                  <div className="mt-4">
                    <label
                      htmlFor="reply-optional-note"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {copy.optionalNoteLabel}
                    </label>
                    <input
                      id="reply-optional-note"
                      type="text"
                      maxLength={300}
                      value={optionalNote}
                      onChange={(e) => setOptionalNote(e.target.value)}
                      placeholder={copy.optionalNotePlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-white placeholder:text-gray-500 outline-none focus:border-red-400 sm:text-sm"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Language */}
            {step === 3 && (
              <div className="mt-5">
                <p className="text-sm font-black text-white sm:text-base">
                  {copy.step3Question}
                </p>
                <p className="mt-1 text-xs text-gray-300">{copy.step3Hint}</p>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                  {EMAIL_LANGUAGES.map((lang) => {
                    const selected = emailLanguage === lang.value;
                    return (
                      <button
                        key={lang.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setEmailLanguage(lang.value)}
                        className={`cursor-pointer rounded-2xl border px-4 py-4 text-center text-sm font-black transition ${
                          selected
                            ? "border-red-400 bg-red-500/25 text-white shadow-[0_0_20px_rgba(226,34,39,0.25)]"
                            : "border-white/15 bg-black/35 text-gray-200 hover:border-white/30 hover:bg-white/10"
                        }`}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Message Choice (Automatic vs Write My Own) */}
            {step === 4 && (
              <div className="mt-5">
                <p className="text-sm font-black text-white sm:text-base">
                  {copy.step4Question}
                </p>

                <div className="mt-3.5 grid gap-3">
                  <button
                    type="button"
                    aria-pressed={messageMode === "auto"}
                    onClick={() => setMessageMode("auto")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      messageMode === "auto"
                        ? "border-red-400 bg-red-500/20 text-white"
                        : "border-white/15 bg-black/35 text-gray-200 hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black">
                        {copy.autoMessageTitle}
                      </span>
                      {messageMode === "auto" && (
                        <span className="text-red-300 font-black">✓</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-gray-300">
                      {copy.autoMessageDesc}
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={messageMode === "custom"}
                    onClick={() => setMessageMode("custom")}
                    className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                      messageMode === "custom"
                        ? "border-red-400 bg-red-500/20 text-white"
                        : "border-white/15 bg-black/35 text-gray-200 hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black">
                        {copy.customMessageTitle}
                      </span>
                      {messageMode === "custom" && (
                        <span className="text-red-300 font-black">✓</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-gray-300">
                      {copy.customMessageDesc}
                    </p>
                  </button>
                </div>

                {messageMode === "custom" && (
                  <div className="mt-4">
                    <label
                      htmlFor="reply-custom-message"
                      className="block text-xs font-bold text-gray-200"
                    >
                      {copy.customMessageLabel} ({emailLanguage})
                    </label>
                    <textarea
                      id="reply-custom-message"
                      rows={4}
                      maxLength={2500}
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      placeholder={copy.customMessagePlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-white placeholder:text-gray-500 outline-none focus:border-red-400 sm:text-sm"
                    />
                    <p className="mt-1.5 text-[11px] text-gray-400">
                      {copy.customMessageHint}
                    </p>
                    {customMessage.trim().length === 0 && (
                      <p className="mt-1 text-[11px] font-semibold text-amber-300">
                        {copy.customMessageRequired}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Preview & Send */}
            {step === 5 && builtPreview && (
              <div className="mt-5 space-y-3">
                <p className="text-sm font-black text-white sm:text-base">
                  {copy.step5Heading}
                </p>

                <dl className="grid gap-2 rounded-xl border border-white/10 bg-black/40 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-bold text-gray-400">
                      {copy.previewToLabel}
                    </dt>
                    <dd className="mt-0.5 break-all font-bold text-white">
                      {target.clientEmail || copy.previewNoEmail}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-gray-400">
                      {copy.previewLanguageLabel}
                    </dt>
                    <dd className="mt-0.5 font-bold text-red-200">
                      {emailLanguage}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-bold text-gray-400">
                      {copy.previewSubjectLabel}
                    </dt>
                    <dd className="mt-0.5 font-bold text-white">
                      {builtPreview.subject}
                    </dd>
                  </div>
                </dl>

                <div>
                  <p className="text-xs font-bold text-gray-400">
                    {copy.previewBodyLabel}
                  </p>
                  <pre
                    data-testid="reply-email-preview"
                    className="mt-1.5 whitespace-pre-wrap rounded-xl border border-white/15 bg-black/55 p-4 font-sans text-xs leading-6 text-gray-100 sm:text-sm"
                  >
                    {builtPreview.body}
                  </pre>
                </div>
              </div>
            )}

            {sendError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-xs text-red-100"
              >
                {sendError}
              </div>
            )}

            {/* Footer Actions */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  disabled={sending}
                  onClick={handleBack}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white disabled:opacity-40 sm:text-sm"
                >
                  ← {copy.backBtn}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={sending}
                  onClick={onClose}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white disabled:opacity-40 sm:text-sm"
                >
                  {copy.cancelBtn}
                </button>
              )}

              {step < 5 ? (
                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={handleNext}
                  className="cursor-pointer rounded-xl px-5 py-2.5 text-xs font-black text-white shadow-[0_6px_20px_rgba(226,34,39,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {copy.nextBtn} →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={sending || !builtPreview}
                  onClick={handleConfirmSend}
                  className="cursor-pointer rounded-xl px-5 py-2.5 text-xs font-black text-white shadow-[0_6px_20px_rgba(226,34,39,0.32)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {sending ? copy.sendingBtn : copy.sendBtn}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
