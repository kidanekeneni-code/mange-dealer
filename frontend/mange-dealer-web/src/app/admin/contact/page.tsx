"use client";

import { useState } from "react";
import Link from "next/link";
import AdminNavbar from "../../../components/AdminNavbar";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
  deepRed: "#440101",
  navy: "#222831",
  grayBlue: "#55606E",
};

type ContactForm = {
  phone: string;
  whatsapp: string;
  email: string;
  telegram: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  officeLocation: string;
  workingHours: string;
  shortNote: string;
};

const defaultContact: ContactForm = {
  phone: "+251 9XX XXX XXX",
  whatsapp: "+251 9XX XXX XXX",
  email: "mengistu@example.com",
  telegram: "@mengistu_dealer",
  facebook: "https://facebook.com/",
  instagram: "https://instagram.com/",
  tiktok: "https://tiktok.com/",
  youtube: "https://youtube.com/",
  officeLocation: "Addis Ababa, Ethiopia",
  workingHours: "Monday - Saturday, 9:00 AM - 6:00 PM",
  shortNote:
    "For final price discussion, booking confirmation, or viewing appointment, clients should contact Mengistu directly.",
};

function normalizeWhatsAppNumber(value: string) {
  const digitsOnly = value.replace(/[^0-9]/g, "");

  if (digitsOnly.startsWith("0")) {
    return `251${digitsOnly.slice(1)}`;
  }

  return digitsOnly;
}

export default function AdminContactPage() {
  const [contact, setContact] = useState<ContactForm>(defaultContact);
  const [savedContact, setSavedContact] = useState<ContactForm>(defaultContact);
  const [successMessage, setSuccessMessage] = useState("");

  function updateContact<K extends keyof ContactForm>(
    key: K,
    value: ContactForm[K]
  ) {
    setContact((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function saveContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSavedContact(contact);
    setSuccessMessage(
      "Contact information saved in preview. Later Supabase will make it permanent."
    );
  }

  function resetContact() {
    setContact(defaultContact);
    setSavedContact(defaultContact);
    setSuccessMessage("Contact preview reset to default placeholder values.");
  }

  const contactCards = [
    {
      label: "Phone",
      value: savedContact.phone,
      action: `tel:${savedContact.phone}`,
      button: "Call",
    },
    {
      label: "WhatsApp",
      value: savedContact.whatsapp,
      action: `https://wa.me/${normalizeWhatsAppNumber(savedContact.whatsapp)}`,
      button: "Open WhatsApp",
    },
    {
      label: "Email",
      value: savedContact.email,
      action: `mailto:${savedContact.email}`,
      button: "Send Email",
    },
    {
      label: "Telegram",
      value: savedContact.telegram,
      action: `https://t.me/${savedContact.telegram.replace("@", "")}`,
      button: "Open Telegram",
    },
  ];

  const socialCards = [
    {
      label: "Facebook",
      value: savedContact.facebook,
    },
    {
      label: "Instagram",
      value: savedContact.instagram,
    },
    {
      label: "TikTok",
      value: savedContact.tiktok,
    },
    {
      label: "YouTube",
      value: savedContact.youtube,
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
                Admin Contact Info
              </p>
              <h1 className="font-heading max-w-4xl text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                Control how clients reach Mengistu.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-300">
                Update phone, WhatsApp, email, Telegram, social links, office
                location, and contact note from one admin page.
              </p>
            </div>

            <Link
              href="/about/contact"
              className="motion-button rounded-full px-6 py-3 text-sm font-black text-white shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
              }}
            >
              View Public Contact Page
            </Link>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.15fr]">
            <form
              onSubmit={saveContact}
              className="motion-card rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.38)] backdrop-blur-2xl"
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                    Contact Form
                  </p>
                  <h2 className="mt-2 text-2xl font-black">
                    Edit Contact Details
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={resetContact}
                  className="rounded-full border border-white/10 px-4 py-2 text-xs font-black text-gray-200 hover:bg-white/10"
                >
                  Reset
                </button>
              </div>

              {successMessage && (
                <div className="mb-5 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm font-bold text-red-100">
                  {successMessage}
                </div>
              )}

              <div className="grid gap-4">
                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Phone Number
                  </span>
                  <input
                    value={contact.phone}
                    onChange={(event) =>
                      updateContact("phone", event.target.value)
                    }
                    placeholder="+251 9XX XXX XXX"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    WhatsApp Number
                  </span>
                  <input
                    value={contact.whatsapp}
                    onChange={(event) =>
                      updateContact("whatsapp", event.target.value)
                    }
                    placeholder="+251 9XX XXX XXX"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Email Address
                  </span>
                  <input
                    value={contact.email}
                    onChange={(event) =>
                      updateContact("email", event.target.value)
                    }
                    placeholder="mengistu@example.com"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Telegram Username
                  </span>
                  <input
                    value={contact.telegram}
                    onChange={(event) =>
                      updateContact("telegram", event.target.value)
                    }
                    placeholder="@mengistu_dealer"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Facebook Link
                    </span>
                    <input
                      value={contact.facebook}
                      onChange={(event) =>
                        updateContact("facebook", event.target.value)
                      }
                      placeholder="https://facebook.com/..."
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Instagram Link
                    </span>
                    <input
                      value={contact.instagram}
                      onChange={(event) =>
                        updateContact("instagram", event.target.value)
                      }
                      placeholder="https://instagram.com/..."
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      TikTok Link
                    </span>
                    <input
                      value={contact.tiktok}
                      onChange={(event) =>
                        updateContact("tiktok", event.target.value)
                      }
                      placeholder="https://tiktok.com/..."
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      YouTube Link
                    </span>
                    <input
                      value={contact.youtube}
                      onChange={(event) =>
                        updateContact("youtube", event.target.value)
                      }
                      placeholder="https://youtube.com/..."
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>
                </div>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Office / Main Location
                  </span>
                  <input
                    value={contact.officeLocation}
                    onChange={(event) =>
                      updateContact("officeLocation", event.target.value)
                    }
                    placeholder="Addis Ababa, Ethiopia"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Working Hours
                  </span>
                  <input
                    value={contact.workingHours}
                    onChange={(event) =>
                      updateContact("workingHours", event.target.value)
                    }
                    placeholder="Monday - Saturday, 9:00 AM - 6:00 PM"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Short Contact Note
                  </span>
                  <textarea
                    value={contact.shortNote}
                    onChange={(event) =>
                      updateContact("shortNote", event.target.value)
                    }
                    rows={4}
                    placeholder="Tell clients how final discussion happens..."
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
                  Save Contact Preview
                </button>
              </div>
            </form>

            <section className="grid gap-6">
              <div className="motion-card motion-card-delay-1 rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 backdrop-blur-2xl">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                  Public Preview
                </p>
                <h2 className="mt-2 text-3xl font-black">
                  Contact Mengistu
                </h2>
                <p className="mt-4 leading-7 text-gray-300">
                  {savedContact.shortNote}
                </p>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {contactCards.map((item, index) => (
                    <div
                      key={item.label}
                      className={`motion-card motion-card-delay-${
                        index + 2
                      } rounded-[1.6rem] border border-white/10 bg-black/25 p-5 motion-hover-lift`}
                    >
                      <p className="text-sm font-black uppercase tracking-[0.18em] text-gray-500">
                        {item.label}
                      </p>
                      <p className="mt-3 break-words text-lg font-black text-white">
                        {item.value}
                      </p>
                      <a
                        href={item.action}
                        target={
                          item.action.startsWith("http") ? "_blank" : undefined
                        }
                        className="mt-4 inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                      >
                        {item.button}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="motion-card motion-card-delay-2 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-2xl">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                  Business Details
                </p>

                <div className="mt-5 grid gap-4">
                  <div className="rounded-[1.5rem] border border-white/10 bg-black/25 p-5">
                    <p className="text-sm font-black text-gray-400">
                      Main Location
                    </p>
                    <p className="mt-2 text-xl font-black">
                      {savedContact.officeLocation}
                    </p>
                  </div>

                  <div className="rounded-[1.5rem] border border-white/10 bg-black/25 p-5">
                    <p className="text-sm font-black text-gray-400">
                      Working Hours
                    </p>
                    <p className="mt-2 text-xl font-black">
                      {savedContact.workingHours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="motion-card motion-card-delay-3 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-2xl">
                <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                  Social Links
                </p>

                <div className="mt-5 grid gap-3">
                  {socialCards.map((item) => (
                    <a
                      key={item.label}
                      href={item.value}
                      target="_blank"
                      className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-white/10 bg-black/25 p-4 transition hover:bg-white/10"
                    >
                      <span className="font-black">{item.label}</span>
                      <span className="truncate text-sm text-gray-400">
                        {item.value}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="motion-card motion-card-delay-4 rounded-[2rem] border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-2xl">
                <h3 className="text-xl font-black">Backend note</h3>
                <p className="mt-3 leading-7 text-red-100/90">
                  Right now this page saves only inside the current screen.
                  Later, we will connect it to Supabase so Mengistu can update
                  contact info permanently without touching the code.
                </p>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}