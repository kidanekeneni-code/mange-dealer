"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import PublicNavbar from "../../components/PublicNavbar";
import {
  ApiClientError,
  forgotPasswordApi,
  isApiConfigured,
  isUnconfiguredError,
} from "../../lib/api";
import { getFriendlyErrorMessage } from "../../lib/friendlyError";
import { useExtraTranslations } from "../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  darkRed: "#6C0102",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SubmitOutcome =
  | { kind: "idle" }
  | { kind: "sent" }
  | { kind: "email_not_configured" }
  | { kind: "demo_not_configured" };

export default function ForgotPasswordPage() {
  const { language, extra } = useExtraTranslations();
  const copy = extra.passwordReset;
  const apiConfigured = isApiConfigured();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<SubmitOutcome>({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailError(null);
    setServerError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || trimmedEmail.length > 254 || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError(copy.emailInvalid);
      return;
    }

    if (!apiConfigured) {
      setOutcome({ kind: "demo_not_configured" });
      return;
    }

    setSubmitting(true);
    try {
      const response = await forgotPasswordApi({
        email: trimmedEmail,
        language,
      });

      if (response.emailConfigured === false) {
        setOutcome({ kind: "email_not_configured" });
      } else {
        setOutcome({ kind: "sent" });
      }
    } catch (err: unknown) {
      if (isUnconfiguredError(err)) {
        setOutcome({ kind: "demo_not_configured" });
      } else if (err instanceof ApiClientError && err.status === 429) {
        setServerError(copy.tooManyAttempts);
      } else {
        setServerError(
          getFriendlyErrorMessage(err, language, "forgotPassword"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <PublicNavbar />

      <section className="relative overflow-hidden px-5 py-12 sm:px-8 md:px-10 md:py-20">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.22), transparent 32%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.18), transparent 28%),
              radial-gradient(circle at 72% 82%, rgba(85,96,110,0.16), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #1a1f27 54%, #3c0203 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-lg">
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-red-500/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111319]/90 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:p-8">
              <div className="flex justify-center">
                <div className="relative h-20 w-40 sm:h-24 sm:w-48">
                  <Image
                    src="/images/mengistu-logo-big.png"
                    alt="Mengistu logo"
                    fill
                    priority
                    sizes="192px"
                    className="object-contain drop-shadow-[0_0_28px_rgba(226,34,39,0.85)]"
                  />
                </div>
              </div>

              <div className="mt-6">
                <p
                  className="text-xs font-black uppercase tracking-[0.25em]"
                  style={{ color: colors.brightRed }}
                >
                  {copy.forgotEyebrow}
                </p>
                <h1 className="font-heading mt-2 text-2xl font-black text-white sm:text-3xl">
                  {copy.forgotTitle}
                </h1>
                <p className="mt-2 text-sm leading-6 text-gray-300">
                  {copy.forgotSubtitle}
                </p>
              </div>

              {outcome.kind === "sent" && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-5"
                >
                  <p className="text-sm font-black text-emerald-200">
                    {copy.genericSentTitle}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-emerald-100">
                    {copy.genericSentBody}
                  </p>
                </div>
              )}

              {outcome.kind === "email_not_configured" && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-amber-400/35 bg-amber-500/15 p-5"
                >
                  <p className="text-sm font-black text-amber-200">
                    {copy.emailNotConfiguredTitle}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-amber-100">
                    {copy.emailNotConfiguredBody}
                  </p>
                </div>
              )}

              {outcome.kind === "demo_not_configured" && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-amber-400/35 bg-amber-500/15 p-5"
                >
                  <p className="text-sm font-black text-amber-200">
                    {copy.emailNotConfiguredTitle}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-amber-100">
                    {copy.demoEmailNotConfiguredBody}
                  </p>
                </div>
              )}

              {serverError && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-3.5 text-sm leading-6 text-red-100"
                >
                  {serverError}
                </div>
              )}

              {outcome.kind === "idle" && (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="block text-sm font-bold text-gray-200"
                    >
                      {copy.emailLabel} <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="forgot-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError(null);
                      }}
                      placeholder={copy.emailPlaceholder}
                      aria-invalid={Boolean(emailError)}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                    {emailError && (
                      <p className="mt-1.5 text-xs font-medium text-red-300">
                        {emailError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 w-full rounded-xl px-6 py-3.5 text-sm font-black uppercase tracking-wide text-white shadow-[0_8px_24px_rgba(226,34,39,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                    }}
                  >
                    {submitting ? copy.sendingLinkBtn : copy.sendLinkBtn}
                  </button>
                </form>
              )}

              <div className="mt-6 text-center">
                <Link
                  href="/login"
                  className="text-sm font-bold text-gray-300 underline decoration-red-500/70 underline-offset-4 transition hover:text-white"
                >
                  {copy.backToLogin}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
