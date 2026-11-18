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

type MeetingStatus = "Upcoming" | "Completed" | "Cancelled";

type Meeting = {
  id: string;
  clientName: string;
  phone: string;
  listingId: string;
  meetingType:
    | "Property Viewing"
    | "Car Viewing"
    | "Office Meeting"
    | "Phone Call";
  date: string;
  time: string;
  location: string;
  mapLink: string;
  dealDeadline: string;
  note: string;
  status: MeetingStatus;
};

type MeetingForm = {
  clientName: string;
  phone: string;
  listingId: string;
  meetingType: Meeting["meetingType"];
  date: string;
  time: string;
  location: string;
  mapLink: string;
  dealDeadline: string;
  note: string;
  status: MeetingStatus;
};

const statuses: MeetingStatus[] = ["Upcoming", "Completed", "Cancelled"];

const meetingTypes: Meeting["meetingType"][] = [
  "Property Viewing",
  "Car Viewing",
  "Office Meeting",
  "Phone Call",
];

const starterMeetings: Meeting[] = [
  {
    id: "MTG-1001",
    clientName: "Abel Tesfaye",
    phone: "+251 911 000 111",
    listingId: "apt-001",
    meetingType: "Property Viewing",
    date: "2026-06-14",
    time: "10:00",
    location: "Addis Ababa, Bole",
    mapLink: "https://maps.google.com",
    dealDeadline: "2026-06-18",
    note: "Client wants to see apartment parking and balcony.",
    status: "Upcoming",
  },
  {
    id: "MTG-1002",
    clientName: "Sara Alemu",
    phone: "+251 922 000 222",
    listingId: "car-001",
    meetingType: "Car Viewing",
    date: "2026-06-14",
    time: "14:30",
    location: "Airport Area",
    mapLink: "https://maps.google.com",
    dealDeadline: "",
    note: "Client needs SUV for one day airport pickup.",
    status: "Upcoming",
  },
  {
    id: "MTG-1003",
    clientName: "Dawit Bekele",
    phone: "+251 933 000 333",
    listingId: "land-001",
    meetingType: "Office Meeting",
    date: "2026-06-15",
    time: "11:00",
    location: "Office / Addis Ababa",
    mapLink: "",
    dealDeadline: "2026-06-20",
    note: "Discuss land price and document process.",
    status: "Completed",
  },
];

const emptyForm: MeetingForm = {
  clientName: "",
  phone: "",
  listingId: listings[0]?.id ?? "",
  meetingType: "Property Viewing",
  date: "",
  time: "",
  location: "",
  mapLink: "",
  dealDeadline: "",
  note: "",
  status: "Upcoming",
};

function statusStyle(status: MeetingStatus) {
  if (status === "Upcoming") {
    return "border-emerald-400/30 bg-emerald-500/10 text-emerald-100";
  }

  if (status === "Completed") {
    return "border-blue-400/30 bg-blue-500/10 text-blue-100";
  }

  return "border-orange-400/30 bg-orange-500/10 text-orange-100";
}

function makeFormFromMeeting(meeting: Meeting): MeetingForm {
  return {
    clientName: meeting.clientName,
    phone: meeting.phone,
    listingId: meeting.listingId,
    meetingType: meeting.meetingType,
    date: meeting.date,
    time: meeting.time,
    location: meeting.location,
    mapLink: meeting.mapLink,
    dealDeadline: meeting.dealDeadline,
    note: meeting.note,
    status: meeting.status,
  };
}

function getDaysLeft(deadline: string) {
  if (!deadline) return null;

  const today = new Date();
  const deadlineDate = new Date(`${deadline}T23:59:59`);

  const difference = deadlineDate.getTime() - today.getTime();
  const daysLeft = Math.ceil(difference / (1000 * 60 * 60 * 24));

  return daysLeft;
}

export default function AdminSchedulePage() {
  const [meetings, setMeetings] = useState<Meeting[]>(starterMeetings);
  const [form, setForm] = useState<MeetingForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | MeetingStatus>("All");
  const [successMessage, setSuccessMessage] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [sortKey, setSortKey] = useState<"date" | "clientName" | "status">(
    "date"
  );

  const filteredMeetings = useMemo(() => {
    const result = meetings.filter((meeting) => {
      const listing = listings.find((item) => item.id === meeting.listingId);

      const matchesSearch =
        meeting.clientName.toLowerCase().includes(search.toLowerCase()) ||
        meeting.phone.toLowerCase().includes(search.toLowerCase()) ||
        meeting.location.toLowerCase().includes(search.toLowerCase()) ||
        meeting.meetingType.toLowerCase().includes(search.toLowerCase()) ||
        meeting.status.toLowerCase().includes(search.toLowerCase()) ||
        listing?.title.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || meeting.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    return result.sort((a, b) => {
      if (sortKey === "clientName") {
        return a.clientName.localeCompare(b.clientName);
      }

      if (sortKey === "status") {
        return a.status.localeCompare(b.status);
      }

      return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
    });
  }, [meetings, search, statusFilter, sortKey]);

  const upcomingCount = meetings.filter(
    (meeting) => meeting.status === "Upcoming"
  ).length;

  const completedCount = meetings.filter(
    (meeting) => meeting.status === "Completed"
  ).length;

  const mapMeetingsCount = meetings.filter(
    (meeting) => meeting.mapLink.trim().length > 0
  ).length;

  const urgentDeals = meetings.filter((meeting) => {
    const daysLeft = getDaysLeft(meeting.dealDeadline);
    return daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
  });

  function updateForm<K extends keyof MeetingForm>(
    key: K,
    value: MeetingForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setSuccessMessage("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.clientName.trim() ||
      !form.phone.trim() ||
      !form.date ||
      !form.time ||
      !form.location.trim()
    ) {
      setSuccessMessage(
        "Please fill client name, phone, date, time, and location."
      );
      return;
    }

    const meetingData: Meeting = {
      id: editingId ?? `MTG-${Date.now()}`,
      clientName: form.clientName.trim(),
      phone: form.phone.trim(),
      listingId: form.listingId,
      meetingType: form.meetingType,
      date: form.date,
      time: form.time,
      location: form.location.trim(),
      mapLink: form.mapLink.trim(),
      dealDeadline: form.dealDeadline,
      note:
        form.note.trim() ||
        "Meeting created from Mengistu admin schedule preview.",
      status: form.status,
    };

    if (editingId) {
      setMeetings((previous) =>
        previous.map((meeting) =>
          meeting.id === editingId ? meetingData : meeting
        )
      );
      setSuccessMessage("Meeting updated successfully.");
    } else {
      setMeetings((previous) => [meetingData, ...previous]);
      setSuccessMessage("New meeting added successfully.");
    }

    setForm(emptyForm);
    setEditingId(null);
  }

  function editMeeting(meeting: Meeting) {
    setForm(makeFormFromMeeting(meeting));
    setEditingId(meeting.id);
    setSuccessMessage("Editing mode opened. Update the meeting and save.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteMeeting(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this meeting from the schedule preview?"
    );

    if (!confirmed) return;

    setMeetings((previous) => previous.filter((meeting) => meeting.id !== id));

    if (editingId === id) resetForm();

    setSuccessMessage("Meeting removed from preview.");
  }

  function changeStatus(id: string, status: MeetingStatus) {
    setMeetings((previous) =>
      previous.map((meeting) =>
        meeting.id === id ? { ...meeting, status } : meeting
      )
    );

    setSuccessMessage("Meeting status changed.");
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
                Admin Schedule
              </p>
              <h1 className="font-heading max-w-4xl text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                Manage meetings, maps, and deal deadlines.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-300">
                Create viewing appointments, add Google Maps links, track deal
                deadlines, and switch between card mode and table mode.
              </p>
            </div>

            <Link
              href="/admin/requests"
              className="motion-button rounded-full px-6 py-3 text-sm font-black text-white shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
              }}
            >
              Back to Requests
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              ["Total Meetings", meetings.length],
              ["Upcoming", upcomingCount],
              ["Completed", completedCount],
              ["Map Links", mapMeetingsCount],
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

          {urgentDeals.length > 0 && (
            <div className="motion-card motion-card-delay-2 mt-8 rounded-[2rem] border border-orange-400/20 bg-orange-500/10 p-6 backdrop-blur-2xl">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-orange-100/70">
                    Deal Reminder
                  </p>
                  <h2 className="mt-2 text-2xl font-black text-orange-100">
                    Deals ending soon
                  </h2>
                </div>
                <span className="rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-xs font-black text-orange-100">
                  {urgentDeals.length} urgent
                </span>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {urgentDeals.map((meeting) => {
                  const daysLeft = getDaysLeft(meeting.dealDeadline);
                  const listing = listings.find(
                    (item) => item.id === meeting.listingId
                  );

                  return (
                    <div
                      key={meeting.id}
                      className="rounded-[1.5rem] border border-white/10 bg-black/25 p-5"
                    >
                      <p className="text-sm font-black text-orange-100/80">
                        {listing?.title ?? "Unknown Listing"}
                      </p>
                      <h3 className="mt-2 text-xl font-black">
                        {meeting.clientName}
                      </h3>
                      <p className="mt-2 text-sm text-gray-300">
                        Deadline: {meeting.dealDeadline}
                      </p>
                      <p
                        className="mt-3 text-3xl font-black"
                        style={{ color: colors.brightRed }}
                      >
                        {daysLeft} days left
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.25fr]">
            <form
              onSubmit={handleSubmit}
              className="motion-card rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.38)] backdrop-blur-2xl"
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                    Meeting Form
                  </p>
                  <h2 className="mt-2 text-2xl font-black">
                    {editingId ? "Edit Meeting" : "Add New Meeting"}
                  </h2>
                </div>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full border border-white/10 px-4 py-2 text-xs font-black text-gray-200 hover:bg-white/10"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {successMessage && (
                <div className="mb-5 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm font-bold text-red-100">
                  {successMessage}
                </div>
              )}

              <div className="grid gap-4">
                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Client Name
                  </span>
                  <input
                    value={form.clientName}
                    onChange={(event) =>
                      updateForm("clientName", event.target.value)
                    }
                    placeholder="Client full name"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Phone Number
                  </span>
                  <input
                    value={form.phone}
                    onChange={(event) =>
                      updateForm("phone", event.target.value)
                    }
                    placeholder="+251 9XX XXX XXX"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Related Listing
                  </span>
                  <select
                    value={form.listingId}
                    onChange={(event) =>
                      updateForm("listingId", event.target.value)
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  >
                    {listings.map((listing) => (
                      <option key={listing.id} value={listing.id}>
                        {listing.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Meeting Type
                  </span>
                  <select
                    value={form.meetingType}
                    onChange={(event) =>
                      updateForm(
                        "meetingType",
                        event.target.value as Meeting["meetingType"]
                      )
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  >
                    {meetingTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Date
                    </span>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(event) =>
                        updateForm("date", event.target.value)
                      }
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Time
                    </span>
                    <input
                      type="time"
                      value={form.time}
                      onChange={(event) =>
                        updateForm("time", event.target.value)
                      }
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>
                </div>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Meeting Location
                  </span>
                  <input
                    value={form.location}
                    onChange={(event) =>
                      updateForm("location", event.target.value)
                    }
                    placeholder="Addis Ababa, Bole / Office / Phone call"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Google Maps Link Optional
                  </span>
                  <input
                    value={form.mapLink}
                    onChange={(event) =>
                      updateForm("mapLink", event.target.value)
                    }
                    placeholder="https://maps.google.com/..."
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Deal Deadline Optional
                  </span>
                  <input
                    type="date"
                    value={form.dealDeadline}
                    onChange={(event) =>
                      updateForm("dealDeadline", event.target.value)
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Status
                  </span>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateForm("status", event.target.value as MeetingStatus)
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Meeting Note
                  </span>
                  <textarea
                    value={form.note}
                    onChange={(event) => updateForm("note", event.target.value)}
                    placeholder="Write reminder or important client details..."
                    rows={4}
                    className="resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <button
                  type="submit"
                  className="motion-button mt-2 rounded-full px-6 py-4 text-sm font-black text-white shadow-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  {editingId ? "Save Meeting" : "Add Meeting"}
                </button>
              </div>
            </form>

            <section className="motion-card motion-card-delay-2 rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-2xl">
              <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                    Schedule Board
                  </p>
                  <h2 className="mt-2 text-2xl font-black">
                    Upcoming Appointments
                  </h2>

                  <button
                    type="button"
                    onClick={() =>
                      setViewMode((previous) =>
                        previous === "cards" ? "table" : "cards"
                      )
                    }
                    className="mt-4 rounded-full border border-white/10 bg-white/10 px-5 py-3 text-xs font-black text-white hover:bg-white/15"
                  >
                    {viewMode === "cards"
                      ? "Switch to Table Form"
                      : "Switch to Card Form"}
                  </button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search schedule..."
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as "All" | MeetingStatus)
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  >
                    <option>All</option>
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>

                  <select
                    value={sortKey}
                    onChange={(event) =>
                      setSortKey(
                        event.target.value as "date" | "clientName" | "status"
                      )
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  >
                    <option value="date">Sort by Date</option>
                    <option value="clientName">Sort by Client</option>
                    <option value="status">Sort by Status</option>
                  </select>
                </div>
              </div>

              {filteredMeetings.length === 0 ? (
                <div className="rounded-[2rem] border border-white/10 bg-black/25 p-8 text-center text-gray-300">
                  No meeting found.
                </div>
              ) : viewMode === "table" ? (
                <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-black/25">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1150px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.07] text-xs uppercase tracking-[0.18em] text-gray-400">
                          <th className="px-5 py-4">Date</th>
                          <th className="px-5 py-4">Time</th>
                          <th className="px-5 py-4">Client</th>
                          <th className="px-5 py-4">Phone</th>
                          <th className="px-5 py-4">Listing</th>
                          <th className="px-5 py-4">Location</th>
                          <th className="px-5 py-4">Deadline</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Quick Status</th>
                          <th className="px-5 py-4">Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredMeetings.map((meeting) => {
                          const listing = listings.find(
                            (item) => item.id === meeting.listingId
                          );
                          const daysLeft = getDaysLeft(meeting.dealDeadline);

                          return (
                            <tr
                              key={meeting.id}
                              className="border-b border-white/10 transition hover:bg-white/[0.06]"
                            >
                              <td className="px-5 py-4 font-black text-white">
                                {meeting.date}
                              </td>
                              <td className="px-5 py-4 text-gray-300">
                                {meeting.time}
                              </td>
                              <td className="px-5 py-4">
                                <p className="font-black text-white">
                                  {meeting.clientName}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                  {meeting.id}
                                </p>
                              </td>
                              <td className="px-5 py-4 text-gray-300">
                                {meeting.phone}
                              </td>
                              <td className="px-5 py-4 text-gray-300">
                                {listing?.title ?? "Unknown Listing"}
                              </td>
                              <td className="px-5 py-4 text-gray-300">
                                {meeting.location}
                              </td>
                              <td className="px-5 py-4 text-gray-300">
                                {meeting.dealDeadline ? (
                                  <>
                                    {meeting.dealDeadline}
                                    <br />
                                    <span className="text-xs text-red-100">
                                      {daysLeft} days left
                                    </span>
                                  </>
                                ) : (
                                  "No deadline"
                                )}
                              </td>
                              <td className="px-5 py-4">
                                <span
                                  className={`rounded-full border px-3 py-1 text-xs font-black ${statusStyle(
                                    meeting.status
                                  )}`}
                                >
                                  {meeting.status}
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                <select
                                  value={meeting.status}
                                  onChange={(event) =>
                                    changeStatus(
                                      meeting.id,
                                      event.target.value as MeetingStatus
                                    )
                                  }
                                  className="rounded-full border border-white/10 bg-black/40 px-3 py-2 text-xs font-black text-white outline-none"
                                >
                                  {statuses.map((status) => (
                                    <option key={status}>{status}</option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => editMeeting(meeting)}
                                    className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-black text-white hover:bg-white/15"
                                  >
                                    Edit
                                  </button>

                                  <a
                                    href={`tel:${meeting.phone}`}
                                    className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-black text-white hover:bg-white/15"
                                  >
                                    Call
                                  </a>

                                  {meeting.mapLink && (
                                    <a
                                      href={meeting.mapLink}
                                      target="_blank"
                                      className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-black text-white hover:bg-white/15"
                                    >
                                      Map
                                    </a>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => deleteMeeting(meeting.id)}
                                    className="rounded-full border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-black text-red-100 hover:bg-red-500/20"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredMeetings.map((meeting, index) => {
                    const listing = listings.find(
                      (item) => item.id === meeting.listingId
                    );
                    const daysLeft = getDaysLeft(meeting.dealDeadline);

                    return (
                      <article
                        key={meeting.id}
                        className={`motion-card motion-card-delay-${
                          (index % 6) + 1
                        } rounded-[2rem] border border-white/10 bg-black/25 p-5 motion-hover-lift`}
                      >
                        <div className="grid gap-5 xl:grid-cols-[160px_1fr]">
                          <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-5 text-center">
                            <p
                              className="text-4xl font-black"
                              style={{ color: colors.brightRed }}
                            >
                              {meeting.date.split("-")[2] || "--"}
                            </p>
                            <p className="mt-1 text-sm font-black uppercase tracking-[0.16em] text-gray-400">
                              {meeting.date}
                            </p>
                            <p className="mt-3 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm font-black">
                              {meeting.time}
                            </p>

                            {daysLeft !== null && (
                              <p className="mt-3 rounded-2xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-black text-red-100">
                                {daysLeft} days left
                              </p>
                            )}
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-black ${statusStyle(
                                  meeting.status
                                )}`}
                              >
                                {meeting.status}
                              </span>

                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black text-gray-200">
                                {meeting.id}
                              </span>

                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black text-gray-200">
                                {meeting.meetingType}
                              </span>
                            </div>

                            <h3 className="mt-4 text-2xl font-black">
                              {meeting.clientName}
                            </h3>

                            <p className="mt-2 text-sm text-gray-400">
                              {meeting.phone} • {meeting.location}
                            </p>

                            <p
                              className="mt-3 text-lg font-black"
                              style={{ color: colors.brightRed }}
                            >
                              {listing?.title ?? "Unknown Listing"}
                            </p>

                            {meeting.dealDeadline && (
                              <p className="mt-2 text-sm font-bold text-red-100">
                                Deal deadline: {meeting.dealDeadline}
                              </p>
                            )}

                            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-300">
                              {meeting.note}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-2">
                              {statuses.map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() =>
                                    changeStatus(meeting.id, status)
                                  }
                                  className={`rounded-full border px-3 py-2 text-xs font-black transition ${
                                    meeting.status === status
                                      ? "border-red-400 bg-red-500/20 text-red-100"
                                      : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
                                  }`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>

                            <div className="mt-5 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => editMeeting(meeting)}
                                className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                              >
                                Edit
                              </button>

                              <Link
                                href={`/listings/${meeting.listingId}`}
                                className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                              >
                                View Listing
                              </Link>

                              <a
                                href={`tel:${meeting.phone}`}
                                className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                              >
                                Call
                              </a>

                              {meeting.mapLink && (
                                <a
                                  href={meeting.mapLink}
                                  target="_blank"
                                  className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                                >
                                  Open Map
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() => deleteMeeting(meeting.id)}
                                className="rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-black text-red-100 hover:bg-red-500/20"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="motion-card motion-card-delay-4 mt-8 rounded-[2rem] border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-2xl">
            <h3 className="text-xl font-black">Backend note</h3>
            <p className="mt-3 leading-7 text-red-100/90">
              These reminders, map links, and deadlines are frontend preview
              data. Later, the separate backend API and database will save them
              permanently and use them for real notifications.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}