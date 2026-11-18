"use client";

import Link from "next/link";
import AdminNavbar from "../../components/AdminNavbar";
import { listings } from "../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
  deepRed: "#440101",
  navy: "#222831",
  grayBlue: "#55606E",
};

type AlertPriority = "High" | "Medium" | "Low";

type AdminAlert = {
  id: string;
  title: string;
  message: string;
  priority: AlertPriority;
  type: "Request" | "Meeting" | "Deal" | "Location" | "Reminder";
  actionLabel: string;
  actionHref: string;
};

const adminAlerts: AdminAlert[] = [
  {
    id: "ALT-001",
    title: "3 new client requests waiting",
    message:
      "Clients have sent new requests. Open the request inbox and mark them as contacted.",
    priority: "High",
    type: "Request",
    actionLabel: "Open Requests",
    actionHref: "/admin/requests",
  },
  {
    id: "ALT-002",
    title: "2 meetings scheduled today",
    message:
      "There are viewing appointments today. Check the schedule before calling clients.",
    priority: "Medium",
    type: "Meeting",
    actionLabel: "View Schedule",
    actionHref: "/admin/schedule",
  },
  {
    id: "ALT-003",
    title: "Apartment deal closes in 4 days",
    message:
      "A client follow-up is needed before the deal deadline passes.",
    priority: "High",
    type: "Deal",
    actionLabel: "Review Deals",
    actionHref: "/admin/schedule",
  },
  {
    id: "ALT-004",
    title: "Location meeting needs map confirmation",
    message:
      "One meeting has a physical location. Confirm the map link before sending it to the client.",
    priority: "Medium",
    type: "Location",
    actionLabel: "Open Schedule",
    actionHref: "/admin/schedule",
  },
  {
    id: "ALT-005",
    title: "Contact information should be reviewed",
    message:
      "Before publishing the website, confirm phone, WhatsApp, email, and social links.",
    priority: "Low",
    type: "Reminder",
    actionLabel: "Edit Contact",
    actionHref: "/admin/contact",
  },
];

const todayMeetings = [
  {
    id: "MTG-1001",
    client: "Abel Tesfaye",
    time: "10:00",
    location: "Addis Ababa, Bole",
    type: "Apartment viewing",
    mapLink: "https://maps.google.com",
  },
  {
    id: "MTG-1002",
    client: "Sara Alemu",
    time: "14:30",
    location: "Airport Area",
    type: "SUV viewing",
    mapLink: "https://maps.google.com",
  },
];

const dealReminders = [
  {
    id: "DEAL-001",
    title: "Modern 2 Bedroom Apartment",
    client: "Abel Tesfaye",
    daysLeft: 4,
    status: "Follow-up needed",
  },
  {
    id: "DEAL-002",
    title: "Event Hall",
    client: "Hana Mohammed",
    daysLeft: 2,
    status: "Confirm availability",
  },
  {
    id: "DEAL-003",
    title: "Residential Land",
    client: "Dawit Bekele",
    daysLeft: 7,
    status: "Document discussion",
  },
];

function priorityStyle(priority: AlertPriority) {
  if (priority === "High") {
    return "border-red-400/30 bg-red-500/10 text-red-100";
  }

  if (priority === "Medium") {
    return "border-orange-400/30 bg-orange-500/10 text-orange-100";
  }

  return "border-emerald-400/30 bg-emerald-500/10 text-emerald-100";
}

function typeIcon(type: AdminAlert["type"]) {
  if (type === "Request") return "👤";
  if (type === "Meeting") return "📅";
  if (type === "Deal") return "⏳";
  if (type === "Location") return "📍";
  return "🔔";
}

export default function AdminPage() {
  const availableListings = listings.filter(
    (listing) => listing.status === "Available"
  ).length;

  const bookedListings = listings.filter(
    (listing) => listing.status === "Booked"
  ).length;

  const highPriorityCount = adminAlerts.filter(
    (alert) => alert.priority === "High"
  ).length;

  const adminActions = [
    {
      title: "Manage Listings",
      description: "Add, edit, delete, upload images/videos, and update status.",
      href: "/admin/listings",
      label: "Open Listings",
    },
    {
      title: "Client Requests",
      description: "Review new client messages and change request status.",
      href: "/admin/requests",
      label: "Open Requests",
    },
    {
      title: "Contact Settings",
      description: "Update phone, WhatsApp, email, Telegram, and social links.",
      href: "/admin/contact",
      label: "Open Contact",
    },
    {
      title: "Schedule",
      description: "Manage meetings, viewing appointments, and map links.",
      href: "/admin/schedule",
      label: "Open Schedule",
    },
  ];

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
                Admin Control Center
              </p>
              <h1 className="font-heading max-w-5xl text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                Manage listings, clients, reminders, and meetings.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-300">
                This dashboard gives Mengistu a clear view of urgent client
                requests, today’s meetings, deals ending soon, and location
                meetings before we connect the backend.
              </p>
            </div>

            <Link
              href="/explore"
              className="motion-button rounded-full px-6 py-3 text-sm font-black text-white shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
              }}
            >
              View Public Site
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              ["Total Listings", listings.length],
              ["Available", availableListings],
              ["Booked", bookedListings],
              ["Urgent Alerts", highPriorityCount],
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

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="motion-card rounded-[2rem] border border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                    Notification Center
                  </p>
                  <h2 className="mt-2 text-3xl font-black">
                    Alerts and reminders
                  </h2>
                </div>

                <span className="rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-black text-red-100">
                  {adminAlerts.length} preview alerts
                </span>
              </div>

              <div className="mt-6 grid gap-4">
                {adminAlerts.map((alert, index) => (
                  <article
                    key={alert.id}
                    className={`motion-card motion-card-delay-${
                      (index % 6) + 1
                    } rounded-[1.7rem] border border-white/10 bg-black/25 p-5 motion-hover-lift`}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="flex gap-4">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
                          style={{
                            background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                          }}
                        >
                          {typeIcon(alert.type)}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-black ${priorityStyle(
                                alert.priority
                              )}`}
                            >
                              {alert.priority}
                            </span>

                            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black text-gray-200">
                              {alert.type}
                            </span>
                          </div>

                          <h3 className="mt-3 text-xl font-black">
                            {alert.title}
                          </h3>
                          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
                            {alert.message}
                          </p>
                        </div>
                      </div>

                      <Link
                        href={alert.actionHref}
                        className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                      >
                        {alert.actionLabel}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <aside className="grid gap-6">
              <div className="motion-card motion-card-delay-1 rounded-[2rem] border border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                  Today’s Meetings
                </p>
                <h2 className="mt-2 text-2xl font-black">
                  Location follow-up
                </h2>

                <div className="mt-5 grid gap-4">
                  {todayMeetings.map((meeting) => (
                    <div
                      key={meeting.id}
                      className="rounded-[1.5rem] border border-white/10 bg-black/25 p-5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p
                          className="text-2xl font-black"
                          style={{ color: colors.brightRed }}
                        >
                          {meeting.time}
                        </p>
                        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black">
                          {meeting.type}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-black">
                        {meeting.client}
                      </h3>
                      <p className="mt-2 text-sm text-gray-400">
                        📍 {meeting.location}
                      </p>

                      <a
                        href={meeting.mapLink}
                        target="_blank"
                        className="mt-4 inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                      >
                        Open Map
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="motion-card motion-card-delay-2 rounded-[2rem] border border-white/10 bg-white/[0.07] p-6 backdrop-blur-2xl">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                  Deals Ending Soon
                </p>
                <h2 className="mt-2 text-2xl font-black">
                  Follow-up countdown
                </h2>

                <div className="mt-5 grid gap-4">
                  {dealReminders.map((deal) => (
                    <div
                      key={deal.id}
                      className="rounded-[1.5rem] border border-white/10 bg-black/25 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-black">{deal.title}</h3>
                          <p className="mt-1 text-sm text-gray-400">
                            Client: {deal.client}
                          </p>
                          <p className="mt-2 text-sm text-gray-300">
                            {deal.status}
                          </p>
                        </div>

                        <span className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-center text-sm font-black text-red-100">
                          {deal.daysLeft}
                          <br />
                          days
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>

          <section className="mt-8 grid gap-5 md:grid-cols-4">
            {adminActions.map((action, index) => (
              <Link
                key={action.title}
                href={action.href}
                className={`motion-card motion-card-delay-${
                  index + 1
                } group rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-2xl motion-hover-lift`}
              >
                <h3 className="text-xl font-black">{action.title}</h3>
                <p className="mt-3 min-h-20 text-sm leading-6 text-gray-400">
                  {action.description}
                </p>
                <p
                  className="mt-5 text-sm font-black"
                  style={{ color: colors.brightRed }}
                >
                  {action.label} <span className="motion-arrow">→</span>
                </p>
              </Link>
            ))}
          </section>

          <div className="motion-card motion-card-delay-4 mt-8 rounded-[2rem] border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-2xl">
            <h3 className="text-xl font-black">Frontend preview note</h3>
            <p className="mt-3 leading-7 text-red-100/90">
              These alerts are preview data right now. After backend, they will
              come from real client requests, saved meetings, deal deadlines,
              and admin reminders from the database.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}