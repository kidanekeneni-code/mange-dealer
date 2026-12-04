"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PublicNavbar from "../../components/PublicNavbar";
import {
  ApiClientError,
  isApiConfigured,
  loginUser,
  registerUser,
} from "../../lib/api";
import {
  enableDemoAdminSession,
  enableDemoSession,
  sanitizeNextPath,
  setAuthSession,
  useAuthSession,
} from "../../lib/auth";
import { useTranslations } from "../../lib/i18n";
import { useExtraTranslations } from "../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

type FieldErrors = {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const session = useAuthSession();
  const { t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = t.login;
  const loginExtra = extra.loginExtra;

  const apiConfigured = isApiConfigured();
  const nextPath = sanitizeNextPath(searchParams.get("next"), "/dashboard");

  const urlMode: "login" | "signup" =
    searchParams.get("mode") === "signup" ? "signup" : "login";

  const [modeOverride, setModeOverride] = useState<{
    forUrlMode: "login" | "signup";
    mode: "login" | "signup";
  } | null>(null);

  const mode =
    modeOverride && modeOverride.forUrlMode === urlMode
      ? modeOverride.mode
      : urlMode;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function switchMode(nextMode: "login" | "signup") {
    setModeOverride({ forUrlMode: urlMode, mode: nextMode });
    setFieldErrors({});
    setServerError(null);
  }

  function validateForm(): FieldErrors {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (mode === "signup") {
      if (trimmedName.length < 2) {
        errors.fullName = copy.validation.nameShort;
      } else if (trimmedName.length > 100) {
        errors.fullName = copy.validation.nameLong;
      }

      if (trimmedPhone && (trimmedPhone.length < 6 || trimmedPhone.length > 30)) {
        errors.phone = copy.validation.phoneInvalid;
      }
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = copy.validation.emailInvalid;
    }

    if (!password) {
      errors.password = copy.validation.passwordRequired;
    } else if (mode === "signup" && password.length < 8) {
      errors.password = copy.validation.passwordShort;
    } else if (password.length > 72) {
      errors.password = copy.validation.passwordLong;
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
      setServerError(loginExtra.apiUnconfiguredError);
      return;
    }

    setSubmitting(true);
    try {
      const response =
        mode === "login"
          ? await loginUser({
              email: email.trim().toLowerCase(),
              password,
            })
          : await registerUser({
              fullName: fullName.trim(),
              email: email.trim().toLowerCase(),
              password,
              phone: phone.trim() || undefined,
            });

      setAuthSession(response.user);
      const explicitNext = searchParams.get("next");
      const destination = explicitNext
        ? sanitizeNextPath(
            explicitNext,
            response.user.role === "admin" ? "/admin" : "/dashboard",
          )
        : response.user.role === "admin"
          ? "/admin"
          : "/dashboard";
      router.replace(destination);
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        if (err.status === 503) {
          setServerError(loginExtra.serviceUnavailable503);
        } else {
          setServerError(err.message);
        }
      } else {
        setServerError(loginExtra.networkError);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleEnterDemoMode() {
    if (enableDemoSession()) {
      router.replace(nextPath.startsWith("/admin") ? "/dashboard" : nextPath);
    }
  }

  function handleEnterAdminDemoMode() {
    if (enableDemoAdminSession()) {
      router.replace(nextPath.startsWith("/admin") ? nextPath : "/admin");
    }
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <PublicNavbar />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-16">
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

        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="lg:pt-4">
            <p
              className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
              style={{ color: colors.brightRed }}
            >
              {copy.eyebrow}
            </p>

            <h1 className="font-heading mt-4 max-w-2xl text-4xl font-black leading-tight text-white sm:text-5xl">
              {copy.heading}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-gray-300 sm:text-lg">
              {copy.intro}
            </p>

            {nextPath !== "/dashboard" && (
              <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-gray-200">
                {copy.continueToPrefix}{" "}
                <span className="font-bold text-white">{nextPath}</span>.
              </div>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {copy.benefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl"
                >
                  <h2 className="font-heading text-lg font-black text-white">
                    {benefit.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-gray-300">
                    {benefit.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-5 backdrop-blur-xl">
              <h2 className="font-heading text-lg font-black text-white">
                {copy.noNegotiationHeading}
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-300">
                {copy.noNegotiationBody}
              </p>
            </div>
          </div>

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

              {session.status === "authenticated" && session.user && (
                <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">
                    {session.isDemoMode
                      ? copy.demoSessionLabel
                      : copy.signedInLabel}
                  </p>
                  <p className="mt-2 text-base font-bold text-white">
                    {session.user.full_name}
                  </p>
                  <p className="text-sm text-gray-300">{session.user.email}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href={nextPath}
                      className="rounded-xl px-5 py-2.5 text-sm font-black text-white transition hover:brightness-110"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                      }}
                    >
                      {copy.continueToClient}
                    </Link>
                    <button
                      type="button"
                      onClick={session.signOut}
                      className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
                    >
                      {t.clientNav.signOut}
                    </button>
                  </div>
                </div>
              )}

              <div
                className="mt-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-black/35 p-1.5"
                role="tablist"
                aria-label="Authentication mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => switchMode("login")}
                  className={`rounded-xl px-4 py-3 text-sm font-black transition ${
                    mode === "login"
                      ? "text-white shadow-md"
                      : "text-gray-300 hover:text-white"
                  }`}
                  style={{
                    background:
                      mode === "login"
                        ? `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`
                        : "transparent",
                  }}
                >
                  {copy.tabSignIn}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  onClick={() => switchMode("signup")}
                  className={`rounded-xl px-4 py-3 text-sm font-black transition ${
                    mode === "signup"
                      ? "text-white shadow-md"
                      : "text-gray-300 hover:text-white"
                  }`}
                  style={{
                    background:
                      mode === "signup"
                        ? `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`
                        : "transparent",
                  }}
                >
                  {copy.tabCreateAccount}
                </button>
              </div>

              <div className="mt-6">
                <h2 className="font-heading text-2xl font-black text-white sm:text-3xl">
                  {mode === "login" ? copy.welcomeBack : copy.createYourAccount}
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-300">
                  {mode === "login" ? copy.signInPrompt : copy.registerPrompt}
                </p>
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-3.5 text-sm leading-6 text-red-100"
                >
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="auth-full-name"
                      className="block text-sm font-bold text-gray-200"
                    >
                      {copy.fullNameLabel}{" "}
                      <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="auth-full-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.fullName) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            fullName: undefined,
                          }));
                        }
                      }}
                      placeholder={copy.fullNamePlaceholder}
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1.5 text-xs font-medium text-red-300">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-sm font-bold text-gray-200"
                  >
                    {copy.emailLabel} <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder={copy.emailPlaceholder}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs font-medium text-red-300">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-sm font-bold text-gray-200"
                    >
                      {copy.phoneLabel}{" "}
                      <span className="font-normal text-gray-400">
                        {copy.optionalLabel}
                      </span>
                    </label>
                    <input
                      id="auth-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            phone: undefined,
                          }));
                        }
                      }}
                      placeholder="+251 9XX XXX XXX"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1.5 text-xs font-medium text-red-300">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-bold text-gray-200"
                  >
                    {copy.passwordLabel} <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="auth-password"
                    name="password"
                    type="password"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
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
                    placeholder={
                      mode === "login"
                        ? copy.passwordPlaceholderLogin
                        : copy.passwordPlaceholderSignup
                    }
                    aria-invalid={Boolean(fieldErrors.password)}
                    className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                  />
                  {fieldErrors.password && (
                    <p className="mt-1.5 text-xs font-medium text-red-300">
                      {fieldErrors.password}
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
                  {submitting
                    ? mode === "login"
                      ? copy.submittingSignIn
                      : copy.submittingCreate
                    : mode === "login"
                      ? copy.tabSignIn
                      : copy.tabCreateAccount}
                </button>
              </form>

              <div className="mt-5 text-center text-sm text-gray-300">
                {mode === "login" ? (
                  <p>
                    {copy.noAccountPrompt}{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="font-black text-white underline decoration-red-500 underline-offset-4"
                    >
                      {copy.createOneLink}
                    </button>
                  </p>
                ) : (
                  <p>
                    {copy.haveAccountPrompt}{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-black text-white underline decoration-red-500 underline-offset-4"
                    >
                      {copy.signInLink}
                    </button>
                  </p>
                )}
              </div>

              {!apiConfigured && (
                <div className="mt-6 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-300">
                    {loginExtra.demoHeading}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-amber-100/90">
                    <code className="rounded bg-black/40 px-1 py-0.5">
                      NEXT_PUBLIC_API_URL
                    </code>{" "}
                    {loginExtra.demoBodySuffix}
                  </p>
                  <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={handleEnterDemoMode}
                      className="rounded-xl border border-amber-300/40 bg-amber-400/15 px-3 py-2.5 text-xs font-black uppercase tracking-wider text-amber-100 transition hover:bg-amber-400/25"
                    >
                      {loginExtra.clientDemoButton}
                    </button>
                    <button
                      type="button"
                      onClick={handleEnterAdminDemoMode}
                      className="rounded-xl border border-red-400/40 bg-red-500/20 px-3 py-2.5 text-xs font-black uppercase tracking-wider text-red-100 transition hover:bg-red-500/30"
                    >
                      {loginExtra.adminDemoButton}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function LoginPageFallback() {
  const { extra } = useExtraTranslations();
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#08080a] text-sm font-bold text-gray-300">
      {extra.loginExtra.loadingSignIn}
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginContent />
    </Suspense>
  );
}