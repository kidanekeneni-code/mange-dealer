"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ClientAuthGuard, {
  useClientAuth,
} from "../../../components/ClientAuthGuard";
import ClientNavbar from "../../../components/ClientNavbar";
import {
  DEMO_MEETINGS_STORAGE_KEY,
  DEMO_REQUESTS_STORAGE_KEY,
  initialDemoMeetings,
  initialDemoRequests,
  loadDemoItems,
} from "../../../data/clientDemo";
import {
  getMeetings,
  getRequests,
  getSavedListings,
} from "../../../lib/api";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

type ProfileCounts = {
  saved: number;
  requests: number;
  meetings: number;
};

function ProfileContent() {
  const { user, isDemoMode, signOut } = useClientAuth();
  const { t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.client;
  const [countsState, setCountsState] = useState<{
    key: string;
    counts: ProfileCounts | null;
  }>({ key: "", counts: null });

  const requestKey = isDemoMode ? "demo" : user.id;

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        let saved = 0;
        try {
          const parsed = JSON.parse(
            window.localStorage.getItem("mengistuSavedListings") ?? "[]",
          );
          saved = Array.isArray(parsed) ? parsed.length : 0;
        } catch {
          saved = 0;
        }
        setCountsState({
          key: requestKey,
          counts: {
            saved,
            requests: loadDemoItems(
              DEMO_REQUESTS_STORAGE_KEY,
              initialDemoRequests,
            ).length,
            meetings: loadDemoItems(
              DEMO_MEETINGS_STORAGE_KEY,
              initialDemoMeetings,
            ).length,
          },
        });
      });
      return () => controller.abort();
    }

    Promise.all([
      getSavedListings(controller.signal),
      getRequests({ page: 1, limit: 1, signal: controller.signal }),
      getMeetings({ page: 1, limit: 1, signal: controller.signal }),
    ])
      .then(([savedRes, reqRes, mtgRes]) => {
        if (controller.signal.aborted) return;
        setCountsState({
          key: requestKey,
          counts: {
            saved: savedRes.data.length,
            requests: reqRes.pagination?.totalRequests ?? reqRes.data.length,
            meetings: mtgRes.pagination?.totalMeetings ?? mtgRes.data.length,
          },
        });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setCountsState({
          key: requestKey,
          counts: null,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, requestKey]);

  const loadingCounts = countsState.key !== requestKey;
  const counts = countsState.counts;

  const formattedMemberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar />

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
          <Link
            href="/dashboard"
            className="mb-6 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {copy.backToDashboard}
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.profileEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {user.full_name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                {copy.profileSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={signOut}
              className="rounded-xl border border-red-400/35 bg-red-500/15 px-5 py-3 text-sm font-black text-red-100 transition hover:bg-red-500/30"
            >
              {t.clientNav.signOut}
            </button>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-red-200">
                {copy.accountRole}
              </p>
              <p className="mt-3 text-2xl font-black capitalize text-white">
                {user.role}
              </p>
            </div>

            <Link
              href="/dashboard/saved"
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition hover:border-red-400/40"
            >
              <p className="text-xs font-black uppercase tracking-[0.22em] text-red-200">
                {copy.kpiSaved}
              </p>
              <p className="mt-3 text-3xl font-black tabular-nums text-white">
                {loadingCounts ? "…" : (counts?.saved ?? "—")}
              </p>
            </Link>

            <Link
              href="/dashboard/requests"
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition hover:border-red-400/40"
            >
              <p className="text-xs font-black uppercase tracking-[0.22em] text-red-200">
                {copy.requestsSent}
              </p>
              <p className="mt-3 text-3xl font-black tabular-nums text-white">
                {loadingCounts ? "…" : (counts?.requests ?? "—")}
              </p>
            </Link>

            <Link
              href="/dashboard/meetings"
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition hover:border-red-400/40"
            >
              <p className="text-xs font-black uppercase tracking-[0.22em] text-red-200">
                {copy.kpiMeetings}
              </p>
              <p className="mt-3 text-3xl font-black tabular-nums text-white">
                {loadingCounts ? "…" : (counts?.meetings ?? "—")}
              </p>
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl sm:p-8">
              <p
                className="text-xs font-black uppercase tracking-[0.28em]"
                style={{ color: colors.brightRed }}
              >
                {copy.verifiedDetailsEyebrow}
              </p>
              <h2 className="font-heading mt-2 text-2xl font-black">
                {copy.accountInfoHeading}
              </h2>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    {copy.fullNameLabel}
                  </dt>
                  <dd className="mt-1.5 text-base font-bold text-white">
                    {user.full_name}
                  </dd>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    {copy.emailLabel}
                  </dt>
                  <dd className="mt-1.5 break-all text-base font-bold text-white">
                    {user.email}
                  </dd>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    {copy.phoneLabel}
                  </dt>
                  <dd className="mt-1.5 text-base font-bold text-white">
                    {user.phone || copy.notProvidedReg}
                  </dd>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    {copy.memberSinceLabel}
                  </dt>
                  <dd className="mt-1.5 text-base font-bold text-white">
                    {formattedMemberSince}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 text-xs leading-5 text-gray-400">
                {copy.profileUpdatePrefix}{" "}
                <Link
                  href="/about/contact"
                  className="font-bold text-red-300 underline underline-offset-4 hover:text-white"
                >
                  {copy.contactPageLink}
                </Link>
                .
              </p>
            </section>

            <aside className="rounded-2xl border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-xl sm:p-8">
              <p
                className="text-xs font-black uppercase tracking-[0.28em]"
                style={{ color: colors.brightRed }}
              >
                {copy.directProcessEyebrow}
              </p>
              <h2 className="font-heading mt-2 text-2xl font-black">
                {copy.directProcessHeading}
              </h2>
              <p className="mt-3 text-sm leading-6 text-gray-300">
                {copy.directProcessBody}
              </p>

              <div className="mt-6 space-y-3">
                <Link
                  href="/dashboard/requests"
                  className="block rounded-xl px-5 py-3 text-center text-sm font-black text-white transition hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  {copy.submitViewingOrPurchase}
                </Link>
                <Link
                  href="/dashboard/meetings"
                  className="block rounded-xl border border-white/15 bg-black/30 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
                >
                  {copy.checkScheduledMeetings}
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <ClientAuthGuard>
      <ProfileContent />
    </ClientAuthGuard>
  );
}