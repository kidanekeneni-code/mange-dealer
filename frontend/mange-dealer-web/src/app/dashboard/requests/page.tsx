"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ClientNavbar from "../../../components/ClientNavbar";
import { listings, type Listing } from "../../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const requestTypes = [
  "Request Viewing",
  "Book Meeting",
  "Custom Request",
  "Deadline Request",
];

const categories = [
  "House",
  "Apartment",
  "Car",
  "Land",
  "Hall",
  "Guest House",
  "Other",
] as const;
type RequestCategory = (typeof categories)[number];

const requestTips = [
  {
    title: "Be specific",
    text: "Tell Mengistu the type, location, budget, and deadline.",
    icon: "🎯",
  },
  {
    title: "Clear contact",
    text: "Use a phone or WhatsApp number Mengistu can reach easily.",
    icon: "📞",
  },
  {
    title: "No online negotiation",
    text: "This request only starts the process. Final discussion happens directly.",
    icon: "🤝",
  },
];

function RequestsContent() {
  const searchParams = useSearchParams();
  const listingId = searchParams.get("listing");

  const selectedListing = useMemo(() => {
    if (!listingId) {
      return null;
    }

    return listings.find((listing: Listing) => listing.id === listingId) ?? null;
  }, [listingId]);

  const [requestType, setRequestType] = useState("Request Viewing");
  const [category, setCategory] = useState<RequestCategory>(
  (selectedListing?.category ?? "House") as RequestCategory
);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState(selectedListing?.location ?? "");
  const [budget, setBudget] = useState(selectedListing?.priceLabel ?? "");
  const [deadline, setDeadline] = useState("");
  const [contactMethod, setContactMethod] = useState("Phone Call");
  const [message, setMessage] = useState(
    selectedListing
      ? `I am interested in ${selectedListing.title}. Please contact me about this listing.`
      : ""
  );

  const [showSuccess, setShowSuccess] = useState(false);
  const [savedRequest, setSavedRequest] = useState<null | {
    requestType: string;
    category: string;
    listingTitle: string;
    listingPrice: string;
    fullName: string;
    phone: string;
    location: string;
    budget: string;
    deadline: string;
    contactMethod: string;
    message: string;
  }>(null);

  function saveRequestPreview() {
    const previewRequest = {
      requestType,
      category,
      listingTitle: selectedListing?.title ?? "No specific listing selected",
      listingPrice: selectedListing?.priceLabel ?? "Not attached",
      fullName: fullName.trim() || "Not provided",
      phone: phone.trim() || "Not provided",
      location: location.trim() || "Not provided",
      budget: budget.trim() || "Not provided",
      deadline: deadline || "Not provided",
      contactMethod,
      message: message.trim() || "No message added",
    };

    setSavedRequest(previewRequest);
    setShowSuccess(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function clearForm() {
    setRequestType("Request Viewing");
    setCategory(selectedListing?.category ?? "House");
    setFullName("");
    setPhone("");
    setLocation(selectedListing?.location ?? "");
    setBudget(selectedListing?.priceLabel ?? "");
    setDeadline("");
    setContactMethod("Phone Call");
    setMessage(
      selectedListing
        ? `I am interested in ${selectedListing.title}. Please contact me about this listing.`
        : ""
    );
    setShowSuccess(false);
    setSavedRequest(null);
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar />

      <section className="relative overflow-hidden px-5 py-12 sm:px-8 md:px-10 md:py-20">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.22), transparent 30%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.18), transparent 28%),
              radial-gradient(circle at 72% 82%, rgba(85,96,110,0.16), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 54%, #440101 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          {showSuccess && savedRequest && (
            <div className="mb-8 rounded-[2rem] border border-green-400/30 bg-green-500/10 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.35em] text-green-300">
                    Saved Preview
                  </p>

                  <h2 className="font-heading mt-3 text-3xl font-black">
                    Request preview saved successfully ✅
                  </h2>

                  <p className="mt-3 leading-7 text-gray-300">
                    This is only saved on the screen for now. Later, when we add
                    Supabase, this will be saved in the database and Mengistu
                    will see it privately.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearForm}
                  className="rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm font-black text-white transition hover:bg-white/20"
                >
                  Clear
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                    Request Type
                  </p>
                  <p className="mt-2 font-bold">{savedRequest.requestType}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                    Category
                  </p>
                  <p className="mt-2 font-bold">{savedRequest.category}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                    Client
                  </p>
                  <p className="mt-2 font-bold">{savedRequest.fullName}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                    Contact
                  </p>
                  <p className="mt-2 font-bold">{savedRequest.phone}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                    Attached Listing
                  </p>

                  <p className="mt-2 font-bold">{savedRequest.listingTitle}</p>
                  <p
                    className="mt-2 text-lg font-black"
                    style={{ color: colors.brightRed }}
                  >
                    {savedRequest.listingPrice}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                    Location / Budget
                  </p>

                  <p className="mt-2 font-bold">{savedRequest.location}</p>
                  <p className="mt-2 text-gray-300">{savedRequest.budget}</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="text-xs font-black uppercase tracking-[0.25em] text-gray-400">
                  Message
                </p>

                <p className="mt-3 leading-7 text-gray-300">
                  {savedRequest.message}
                </p>
              </div>
            </div>
          )}

          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Requests / Booking
              </p>

              <h1 className="font-heading mt-5 max-w-5xl text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
                Tell Mengistu what you need.
              </h1>
            </div>

            <Link
              href="/dashboard"
              className="rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm font-bold backdrop-blur-md transition hover:bg-white/20"
            >
              ← Dashboard
            </Link>
          </div>

          <p className="max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
            This is where clients request a viewing, book a meeting, or describe
            what they are looking for.
          </p>

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.72fr_1.28fr]">
            <aside className="space-y-6">
              {selectedListing && (
                <div className="overflow-hidden rounded-[3rem] border border-red-400/20 bg-red-500/10 shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={selectedListing.imageUrl}
                      alt={selectedListing.imageAlt}
                      className="h-full w-full object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />

                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-sm font-black uppercase tracking-[0.25em] text-red-200">
                        Selected Listing
                      </p>

                      <h2 className="font-heading mt-2 text-3xl font-black">
                        {selectedListing.title}
                      </h2>
                    </div>
                  </div>

                  <div className="p-7">
                    <p
                      className="text-3xl font-black"
                      style={{ color: colors.brightRed }}
                    >
                      {selectedListing.priceLabel}
                    </p>

                    <p className="mt-3 leading-7 text-gray-300">
                      {selectedListing.location}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs font-bold">
                        {selectedListing.category}
                      </span>

                      <span className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs font-bold">
                        {selectedListing.type}
                      </span>

                      <span className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs font-bold">
                        {selectedListing.status}
                      </span>
                    </div>

                    <Link
                      href={`/listings/${selectedListing.id}`}
                      className="mt-6 inline-flex rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-black text-white transition hover:bg-white/20"
                    >
                      View Listing Again
                    </Link>
                  </div>
                </div>
              )}

              <div className="rounded-[3rem] border border-red-400/20 bg-red-500/10 p-7 shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
                <p
                  className="text-sm font-black uppercase tracking-[0.35em]"
                  style={{ color: colors.brightRed }}
                >
                  Before sending
                </p>

                <h2 className="font-heading mt-4 text-4xl font-black">
                  Make the request easy to understand.
                </h2>

                <p className="mt-5 leading-8 text-gray-300">
                  The better the request, the easier it is for Mengistu to reply
                  with useful information.
                </p>
              </div>

              <div className="grid gap-4">
                {requestTips.map((tip) => (
                  <div
                    key={tip.title}
                    className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl transition hover:-translate-y-2 hover:bg-white/[0.1]"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-black/25 text-2xl">
                      {tip.icon}
                    </div>

                    <h3 className="font-heading mt-5 text-2xl font-black">
                      {tip.title}
                    </h3>

                    <p className="mt-3 leading-7 text-gray-300">{tip.text}</p>
                  </div>
                ))}
              </div>
            </aside>

            <div className="rounded-[3rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
              <div className="mb-8">
                <p
                  className="text-sm font-black uppercase tracking-[0.35em]"
                  style={{ color: colors.brightRed }}
                >
                  Request Form
                </p>

                <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                  Create a new request
                </h2>

                <p className="mt-3 leading-7 text-gray-300">
                  Front-end preview for now. Later this will connect to
                  Supabase and save the request under the client account.
                </p>
              </div>

              <form className="space-y-6">
                <div>
                  <label className="text-sm font-bold text-gray-300">
                    Request Type
                  </label>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {requestTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setRequestType(type)}
                        className={`rounded-2xl border px-5 py-4 text-left text-sm font-black transition ${
                          requestType === type
                            ? "border-red-400 bg-red-500/20 text-white"
                            : "border-white/10 bg-black/25 text-gray-300 hover:bg-white/10"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-300">
                    Category
                  </label>

                  <div className="mt-3 flex flex-wrap gap-3">
                    {categories.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCategory(item)}
                        className={`rounded-full border px-5 py-3 text-sm font-bold transition ${
                          category === item
                            ? "border-red-400 bg-red-500/20 text-white"
                            : "border-white/10 bg-black/25 text-gray-300 hover:bg-white/10"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Full Name
                    </label>

                    <input
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Your full name"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Phone / WhatsApp
                    </label>

                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="+251..."
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Preferred Location
                    </label>

                    <input
                      type="text"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      placeholder="Example: Bole, CMC, Adama..."
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Budget
                    </label>

                    <input
                      type="text"
                      value={budget}
                      onChange={(event) => setBudget(event.target.value)}
                      placeholder="Example: $700/month or $45,000"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Needed Date / Deadline
                    </label>

                    <input
                      type="date"
                      value={deadline}
                      onChange={(event) => setDeadline(event.target.value)}
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Preferred Contact Method
                    </label>

                    <select
                      value={contactMethod}
                      onChange={(event) => setContactMethod(event.target.value)}
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none focus:border-red-400"
                    >
                      <option className="bg-[#222831]">Phone Call</option>
                      <option className="bg-[#222831]">WhatsApp</option>
                      <option className="bg-[#222831]">Email</option>
                      <option className="bg-[#222831]">Telegram</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-300">
                    Message
                  </label>

                  <textarea
                    rows={6}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Describe what you need clearly..."
                    className="mt-3 w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                  />
                </div>

                <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-5">
                  <p className="text-sm leading-6 text-gray-200">
                    By sending this request, you are asking Mengistu to contact
                    you directly. Final price discussion and agreement do not
                    happen inside the website.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={saveRequestPreview}
                  className="w-full rounded-full px-6 py-4 text-sm font-black uppercase tracking-wide text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  Save Request Preview
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function RequestsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#08080a] text-white">
          Loading request form...
        </main>
      }
    >
      <RequestsContent />
    </Suspense>
  );
}