"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PublicNavbar from "../../components/PublicNavbar";
import PasswordVisibilityButton from "../../components/PasswordVisibilityButton";
import {
  ApiClientError,
  isApiConfigured,
  isUnconfiguredError,
  resetPasswordApi,
} from "../../lib/api";
import { getFriendlyErrorMessage } from "../../lib/friendlyError";
import { useExtraTranslations } from "../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  darkRed: "#6C0102",
};

const RESET_TOKEN_REGEX = /^[a-f0-9]{64}$/i;

type FieldErrors = {
  password?: string;
  confirmPassword?: string;
};

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language, extra } = useExtraTranslations();
  const copy = extra.passwordReset;
  const apiConfigured = isApiConfigured();

  const rawToken = (searchParams.get("token") ?? "").trim();
  const hasValidTokenFormat = RESET_TOKEN_REGEX.test(rawToken);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [tokenInvalid, setTokenInvalid] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function validateForm(): FieldErrors {
    const errors: FieldErrors = {};
    if (!password || password.length < 8) {
      errors.password = copy.passwordShort;
    } else if (password.length > 72) {
      errors.password = copy.passwordLong;
    }

    if (confirmPassword !== password) {
      errors.confirmPassword = copy.passwordMismatch;
    }
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    if (!apiConfigured) {
      setServerError(copy.demoResetNote);
      return;
    }

    setSubmitting(true);
    try {
      await resetPasswordApi({
        token: rawToken,
        password,
        confirmPassword,
      });

      router.replace("/login?reset=1");
    } catch (err: unknown) {
      if (isUnconfiguredError(err)) {
        setServerError(copy.demoResetNote);
      } else if (err instanceof ApiClientError && err.status === 400) {
        setTokenInvalid(true);
      } else if (err instanceof ApiClientError && err.status === 429) {
        setServerError(copy.tooManyAttempts);
      } else {
        setServerError(
          getFriendlyErrorMessage(err, language, "resetPassword"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  const showInvalidLinkState = !hasValidTokenFormat || tokenInvalid;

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

              {showInvalidLinkState ? (
                <div className="mt-6">
                  <p
                    className="text-xs font-black uppercase tracking-[0.25em]"
                    style={{ color: colors.brightRed }}
                  >
                    {copy.resetEyebrow}
                  </p>
                  <h1 className="font-heading mt-2 text-2xl font-black text-white sm:text-3xl">
                    {copy.invalidLinkTitle}
                  </h1>
                  <div
                    role="alert"
                    className="mt-5 rounded-2xl border border-red-400/40 bg-red-500/15 p-4 text-sm leading-6 text-red-100"
                  >
                    {copy.invalidLinkBody}
                  </div>
                  <div className="mt-6 flex flex-col gap-3">
                    <Link
                      href="/forgot-password"
                      className="w-full rounded-xl px-6 py-3.5 text-center text-sm font-black uppercase tracking-wide text-white shadow-[0_8px_24px_rgba(226,34,39,0.3)] transition hover:brightness-110"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                      }}
                    >
                      {copy.requestNewLinkBtn}
                    </Link>
                    <Link
                      href="/login"
                      className="text-center text-sm font-bold text-gray-300 underline decoration-red-500/70 underline-offset-4 transition hover:text-white"
                    >
                      {copy.backToLogin}
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mt-6">
                    <p
                      className="text-xs font-black uppercase tracking-[0.25em]"
                      style={{ color: colors.brightRed }}
                    >
                      {copy.resetEyebrow}
                    </p>
                    <h1 className="font-heading mt-2 text-2xl font-black text-white sm:text-3xl">
                      {copy.resetTitle}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-gray-300">
                      {copy.resetSubtitle}
                    </p>
                  </div>

                  {!apiConfigured && (
                    <div
                      role="status"
                      className="mt-5 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-4 py-3.5 text-sm leading-6 text-amber-100"
                    >
                      {copy.demoResetNote}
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

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-6 space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="reset-new-password"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.newPasswordLabel}{" "}
                        <span className="text-red-400">*</span>
                      </label>
                      <div className="relative mt-2">
                        <input
                          id="reset-new-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (fieldErrors.password) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                password: undefined,
                              }));
                            }
                          }}
                          placeholder={copy.newPasswordPlaceholder}
                          aria-invalid={Boolean(fieldErrors.password)}
                          className="w-full rounded-xl border border-white/15 bg-black/40 py-3.5 pr-12 pl-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                        />
                        <PasswordVisibilityButton
                          visible={showPassword}
                          onToggle={() => setShowPassword((prev) => !prev)}
                          showLabel={copy.showPassword}
                          hideLabel={copy.hidePassword}
                        />
                      </div>
                      {fieldErrors.password && (
                        <p className="mt-1.5 text-xs font-medium text-red-300">
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="reset-confirm-password"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.confirmPasswordLabel}{" "}
                        <span className="text-red-400">*</span>
                      </label>
                      <div className="relative mt-2">
                        <input
                          id="reset-confirm-password"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (fieldErrors.confirmPassword) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                confirmPassword: undefined,
                              }));
                            }
                          }}
                          placeholder={copy.confirmPasswordPlaceholder}
                          aria-invalid={Boolean(fieldErrors.confirmPassword)}
                          className="w-full rounded-xl border border-white/15 bg-black/40 py-3.5 pr-12 pl-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                        />
                        <PasswordVisibilityButton
                          visible={showConfirmPassword}
                          onToggle={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          showLabel={copy.showPassword}
                          hideLabel={copy.hidePassword}
                        />
                      </div>
                      {fieldErrors.confirmPassword && (
                        <p className="mt-1.5 text-xs font-medium text-red-300">
                          {fieldErrors.confirmPassword}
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
                      {submitting ? copy.resettingBtn : copy.resetBtn}
                    </button>
                  </form>

                  <div className="mt-6 text-center">
                    <Link
                      href="/login"
                      className="text-sm font-bold text-gray-300 underline decoration-red-500/70 underline-offset-4 transition hover:text-white"
                    >
                      {copy.backToLogin}
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function ResetPasswordFallback() {
  const { extra } = useExtraTranslations();
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#08080a] text-sm font-bold text-gray-300">
      {extra.passwordReset.loadingPage}
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
