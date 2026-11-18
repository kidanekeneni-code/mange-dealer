"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AdminNavbar from "../../../components/AdminNavbar";
import { listings } from "../../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
  deepRed: "#440101",
  navy: "#222831",
  grayBlue: "#55606E",
};

type RequestStatus = "New" | "Contacted" | "Scheduled" | "Closed";

type ClientRequest = {
  id: string;
  clientName: string;
  phone: string;
  contactMethod: "Phone" | "WhatsApp" | "Email" | "Telegram";
  listingId: string;
  requestType: "Rent" | "Buy" | "Book" | "Ask";
  budget: string;
  preferredDate: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
};

const statuses: RequestStatus[] = ["New", "Contacted", "Scheduled", "Closed"];

const starterRequests: ClientRequest[] = [
  {
    id: "REQ-1001",
    clientName: "Abel Tesfaye",
    phone: "+251 911 000 111",
    contactMethod: "WhatsApp",
    listingId: "apt-001",
    requestType: "Rent",
    budget: "$600 - $750 / month",
    preferredDate: "This week",
    message:
      "I want to see the apartment. I prefer Bole area and parking is important.",
    status: "New",
    createdAt: "Today, 9:20 AM",
  },
  {
    id: "REQ-1002",
    clientName: "Sara Alemu",
    phone: "+251 922 000 222",
    contactMethod: "Phone",
    listingId: "car-001",
    requestType: "Book",
    budget: "$80 / day",
    preferredDate: "Tomorrow morning",
    message:
      "I need the SUV for airport pickup and city movement for one day.",
    status: "Contacted",
    createdAt: "Today, 11:45 AM",
  },
  {
    id: "REQ-1003",
    clientName: "Dawit Bekele",
    phone: "+251 933 000 333",
    contactMethod: "Email",
    listingId: "land-001",
    requestType: "Buy",
    budget: "$40,000 - $45,000",
    preferredDate: "Next week",
    message:
      "I am interested in the land. Please arrange a time to discuss details.",
    status: "Scheduled",
    createdAt: "Yesterday, 4:10 PM",
  },
  {
    id: "REQ-1004",
    clientName: "Hana Mohammed",
    phone: "+251 944 000 444",
    contactMethod: "Telegram",
    listingId: "hall-001",
    requestType: "Book",
    budget: "$300 - $350 / event",
    preferredDate: "Saturday",
    message:
      "I want to book the hall for a family program. Please confirm availability.",
    status: "New",
    createdAt: "Yesterday, 7:30 PM",
  },
];

function statusStyle(status: RequestStatus) {
  if (status === "New") {
    return "border-red-400/30 bg-red-500/10 text-red-100";
  }

  if (status === "Contacted") {
    return "border-blue-400/30 bg-blue-500/10 text-blue-100";
  }

  if (status === "Scheduled") {
    return "border-emerald-400/30 bg-emerald-500/10 text-emerald-100";
  }

  return "border-white/10 bg-white/10 text-gray-200";
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<ClientRequest[]>(starterRequests);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | RequestStatus>("All");
  const [selectedRequest, setSelectedRequest] = useState<ClientRequest | null>(
    starterRequests[0]
  );

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const listing = listings.find((item) => item.id === request.listingId);

      const matchesSearch =
        request.clientName.toLowerCase().includes(search.toLowerCase()) ||
        request.phone.toLowerCase().includes(search.toLowerCase()) ||
        request.id.toLowerCase().includes(search.toLowerCase()) ||
        request.message.toLowerCase().includes(search.toLowerCase()) ||
        listing?.title.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || request.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const newCount = requests.filter((request) => request.status === "New").length;
  const contactedCount = requests.filter(
    (request) => request.status === "Contacted"
  ).length;
  const scheduledCount = requests.filter(
    (request) => request.status === "Scheduled"
  ).length;

  function changeStatus(id: string, status: RequestStatus) {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    );

    setSelectedRequest((previous) =>
      previous && previous.id === id ? { ...previous, status } : previous
    );
  }

  function deleteRequest(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this request from the preview?"
    );

    if (!confirmed) return;

    setRequests((previous) => previous.filter((request) => request.id !== id));

    if (selectedRequest?.id === id) {
      setSelectedRequest(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar />

      <section className="relative overflow-hidden px-6 pb-16 pt-32 md:px-10">
        <div
          className="absolute inset-0 motion-bg"
          style={{
            background: `
              radial-gradient(circle at 12% 12%, rgba(226,34,39,0.24), transparent 32%),
              radial-gradient(circle at 88% 8%, rgba(199,8,12,0.18), transparent 30%),
              radial-gradient(circle at 80% 90%, rgba(85,96,110,0.16), transparent 34%),
              linear-gradient(135deg, #08080a 0%, #222831 50%, #440101 100%)
            `,
          }}
        />

        <div className="absolute left-[10%] top-[16%] h-72 w-72 rounded-full bg-red-600/20 blur-3xl motion-bg" />
        <div className="absolute bottom-[10%] right-[8%] h-80 w-80 rounded-full bg-red-900/30 blur-3xl motion-bg" />

        <div className="relative mx-auto max-w-7xl">
          <div className="animate-page-in flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p
                className="mb-4 text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Admin Requests
              </p>
              <h1 className="font-heading max-w-4xl text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                Track client requests.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-300">
                View who contacted Mengistu, which listing they want, their
                budget, preferred contact method, and request status.
              </p>
            </div>

            <Link
              href="/dashboard/requests"
              className="motion-button rounded-full px-6 py-3 text-sm font-black text-white shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
              }}
            >
              View Client Request Page
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              ["Total Requests", requests.length],
              ["New", newCount],
              ["Contacted", contactedCount],
              ["Scheduled", scheduledCount],
            ].map(([label, value], index) => (
              <div
                key={label}
                className={`motion-card motion-card-delay-${
                  index + 1
                } rounded-[2rem] border border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl motion-hover-lift`}
              >
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-gray-400">
                  {label}
                </p>
                <p className="mt-3 text-4xl font-black">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_0.85fr]">
            <section className="motion-card rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-2xl">
              <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                    Request Inbox
                  </p>
                  <h2 className="mt-2 text-2xl font-black">
                    Client Messages
                  </h2>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search request..."
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as "All" | RequestStatus)
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  >
                    <option>All</option>
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4">
                {filteredRequests.length === 0 ? (
                  <div className="rounded-[2rem] border border-white/10 bg-black/25 p-8 text-center text-gray-300">
                    No request found.
                  </div>
                ) : (
                  filteredRequests.map((request, index) => {
                    const listing = listings.find(
                      (item) => item.id === request.listingId
                    );

                    return (
                      <article
                        key={request.id}
                        className={`motion-card motion-card-delay-${
                          (index % 6) + 1
                        } rounded-[2rem] border border-white/10 bg-black/25 p-5 motion-hover-lift`}
                      >
                        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-black ${statusStyle(
                                  request.status
                                )}`}
                              >
                                {request.status}
                              </span>

                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black text-gray-200">
                                {request.id}
                              </span>

                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black text-gray-200">
                                {request.requestType}
                              </span>
                            </div>

                            <h3 className="mt-4 text-2xl font-black">
                              {request.clientName}
                            </h3>

                            <p className="mt-2 text-sm text-gray-400">
                              {request.createdAt} • {request.phone} •{" "}
                              {request.contactMethod}
                            </p>

                            <p
                              className="mt-3 text-lg font-black"
                              style={{ color: colors.brightRed }}
                            >
                              {listing?.title ?? "Unknown Listing"}
                            </p>

                            <p className="mt-1 text-sm text-gray-400">
                              Budget: {request.budget}
                            </p>

                            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300">
                              {request.message}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2 xl:justify-end">
                            <button
                              type="button"
                              onClick={() => setSelectedRequest(request)}
                              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                            >
                              Open
                            </button>

                            <Link
                              href={`/listings/${request.listingId}`}
                              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                            >
                              Listing
                            </Link>

                            <button
                              type="button"
                              onClick={() => deleteRequest(request.id)}
                              className="rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-black text-red-100 hover:bg-red-500/20"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {statuses.map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => changeStatus(request.id, status)}
                              className={`rounded-full border px-3 py-2 text-xs font-black transition ${
                                request.status === status
                                  ? "border-red-400 bg-red-500/20 text-red-100"
                                  : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>

            <aside className="motion-card motion-card-delay-2 rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 backdrop-blur-2xl">
              <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                Selected Request
              </p>

              {selectedRequest ? (
                <div className="mt-5">
                  {(() => {
                    const listing = listings.find(
                      (item) => item.id === selectedRequest.listingId
                    );

                    return (
                      <>
                        <div className="overflow-hidden rounded-[1.6rem] border border-white/10 bg-black/25">
                          {listing && (
                            <img
                              src={listing.imageUrl}
                              alt={listing.imageAlt}
                              className="h-48 w-full object-cover"
                            />
                          )}

                          <div className="p-5">
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-black ${statusStyle(
                                selectedRequest.status
                              )}`}
                            >
                              {selectedRequest.status}
                            </span>

                            <h2 className="mt-4 text-3xl font-black">
                              {selectedRequest.clientName}
                            </h2>

                            <p className="mt-2 text-sm text-gray-400">
                              {selectedRequest.id}
                            </p>

                            <div className="mt-5 grid gap-3 text-sm">
                              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                                <p className="font-black text-gray-200">
                                  Listing
                                </p>
                                <p className="mt-1 text-gray-400">
                                  {listing?.title ?? "Unknown Listing"}
                                </p>
                              </div>

                              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                                <p className="font-black text-gray-200">
                                  Contact
                                </p>
                                <p className="mt-1 text-gray-400">
                                  {selectedRequest.phone} via{" "}
                                  {selectedRequest.contactMethod}
                                </p>
                              </div>

                              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                                <p className="font-black text-gray-200">
                                  Budget
                                </p>
                                <p className="mt-1 text-gray-400">
                                  {selectedRequest.budget}
                                </p>
                              </div>

                              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                                <p className="font-black text-gray-200">
                                  Preferred Time
                                </p>
                                <p className="mt-1 text-gray-400">
                                  {selectedRequest.preferredDate}
                                </p>
                              </div>

                              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                                <p className="font-black text-gray-200">
                                  Message
                                </p>
                                <p className="mt-2 leading-6 text-gray-400">
                                  {selectedRequest.message}
                                </p>
                              </div>
                            </div>

                            <div className="mt-5 grid gap-3">
                              <a
                                href={`tel:${selectedRequest.phone}`}
                                className="motion-button rounded-full px-5 py-3 text-center text-sm font-black text-white"
                                style={{
                                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                                }}
                              >
                                Call Client
                              </a>

                              <a
                                href={`https://wa.me/${selectedRequest.phone.replace(
                                  /[^0-9]/g,
                                  ""
                                )}`}
                                target="_blank"
                                className="rounded-full border border-white/10 bg-white/10 px-5 py-3 text-center text-sm font-black text-white hover:bg-white/15"
                              >
                                Open WhatsApp
                              </a>

                              <Link
                                href="/admin/schedule"
                                className="rounded-full border border-white/10 bg-white/10 px-5 py-3 text-center text-sm font-black text-white hover:bg-white/15"
                              >
                                Schedule Meeting
                              </Link>
                            </div>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="mt-5 rounded-[2rem] border border-white/10 bg-black/25 p-8 text-center text-gray-300">
                  Select a request to view details.
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}