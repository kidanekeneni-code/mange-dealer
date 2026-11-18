"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AdminNavbar from "../../../components/AdminNavbar";
import {
  listings as starterListings,
  type Listing,
  type ListingCategory,
  type ListingType,
} from "../../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
  deepRed: "#440101",
  navy: "#222831",
  grayBlue: "#55606E",
};

type AdminListing = Listing & {
  galleryImages: string[];
  galleryVideos: string[];
};

type ListingForm = {
  title: string;
  category: ListingCategory;
  type: ListingType;
  location: string;
  price: string;
  priceLabel: string;
  status: Listing["status"];
  shortDescription: string;
  description: string;
  features: string;
  imageUrl: string;
  imageAlt: string;
  uploadedImages: string[];
  uploadedVideos: string[];
};

const categories: ListingCategory[] = [
  "Apartment",
  "House",
  "Car",
  "Land",
  "Hall",
  "Guest House",
];

const types: ListingType[] = ["Rent", "Sale"];

const statuses: Listing["status"][] = [
  "Available",
  "Booked",
  "New",
  "Verified",
];

const starterAdminListings: AdminListing[] = starterListings.map((listing) => ({
  ...listing,
  galleryImages: [listing.imageUrl],
  galleryVideos: [],
}));

const emptyForm: ListingForm = {
  title: "",
  category: "Apartment",
  type: "Rent",
  location: "",
  price: "",
  priceLabel: "",
  status: "Available",
  shortDescription: "",
  description: "",
  features: "",
  imageUrl: "",
  imageAlt: "",
  uploadedImages: [],
  uploadedVideos: [],
};

function makeFormFromListing(listing: AdminListing): ListingForm {
  return {
    title: listing.title,
    category: listing.category,
    type: listing.type,
    location: listing.location,
    price: String(listing.price),
    priceLabel: listing.priceLabel,
    status: listing.status,
    shortDescription: listing.shortDescription,
    description: listing.description,
    features: listing.features.join(", "),
    imageUrl: listing.imageUrl,
    imageAlt: listing.imageAlt,
    uploadedImages: listing.galleryImages.filter(
      (image) => image !== listing.imageUrl
    ),
    uploadedVideos: listing.galleryVideos,
  };
}

function statusStyle(status: Listing["status"]) {
  if (status === "Available") {
    return "border-emerald-400/30 bg-emerald-400/10 text-emerald-200";
  }

  if (status === "Booked") {
    return "border-orange-400/30 bg-orange-400/10 text-orange-200";
  }

  if (status === "Verified") {
    return "border-blue-400/30 bg-blue-400/10 text-blue-200";
  }

  return "border-red-400/30 bg-red-400/10 text-red-100";
}

export default function AdminListingsPage() {
  const [adminListings, setAdminListings] =
    useState<AdminListing[]>(starterAdminListings);
  const [form, setForm] = useState<ListingForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | ListingCategory>(
    "All"
  );
  const [successMessage, setSuccessMessage] = useState("");

  const filteredListings = useMemo(() => {
    return adminListings.filter((listing) => {
      const matchesSearch =
        listing.title.toLowerCase().includes(search.toLowerCase()) ||
        listing.location.toLowerCase().includes(search.toLowerCase()) ||
        listing.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || listing.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [adminListings, search, categoryFilter]);

  const availableCount = adminListings.filter(
    (item) => item.status === "Available"
  ).length;

  const bookedCount = adminListings.filter(
    (item) => item.status === "Booked"
  ).length;

  const mediaCount = adminListings.reduce((total, listing) => {
    return total + listing.galleryImages.length + listing.galleryVideos.length;
  }, 0);

  function updateForm<K extends keyof ListingForm>(
    key: K,
    value: ListingForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (files.length === 0) return;

    const imageUrls = files.map((file) => URL.createObjectURL(file));

    setForm((previous) => ({
      ...previous,
      uploadedImages: [...previous.uploadedImages, ...imageUrls],
    }));

    event.target.value = "";
  }

  function handleVideoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    if (files.length === 0) return;

    const videoUrls = files.map((file) => URL.createObjectURL(file));

    setForm((previous) => ({
      ...previous,
      uploadedVideos: [...previous.uploadedVideos, ...videoUrls],
    }));

    event.target.value = "";
  }

  function removeUploadedImage(indexToRemove: number) {
    setForm((previous) => ({
      ...previous,
      uploadedImages: previous.uploadedImages.filter(
        (_, index) => index !== indexToRemove
      ),
    }));
  }

  function removeUploadedVideo(indexToRemove: number) {
    setForm((previous) => ({
      ...previous,
      uploadedVideos: previous.uploadedVideos.filter(
        (_, index) => index !== indexToRemove
      ),
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setSuccessMessage("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanedTitle = form.title.trim();
    const cleanedLocation = form.location.trim();
    const numericPrice = Number(form.price);

    if (!cleanedTitle || !cleanedLocation || !form.priceLabel.trim()) {
      setSuccessMessage("Please fill title, location, and price label.");
      return;
    }

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setSuccessMessage("Please enter a valid price number.");
      return;
    }

    const featureList = form.features
      .split(",")
      .map((feature) => feature.trim())
      .filter(Boolean);

    const fallbackImage =
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80";

    const mainImage = form.uploadedImages[0] || form.imageUrl.trim() || fallbackImage;

    const galleryImages = Array.from(
      new Set([
        mainImage,
        ...form.uploadedImages,
        ...(form.imageUrl.trim() ? [form.imageUrl.trim()] : []),
      ])
    );

    const listingData: AdminListing = {
      id:
        editingId ??
        `${form.category.toLowerCase().replaceAll(" ", "-")}-${Date.now()}`,
      title: cleanedTitle,
      category: form.category,
      type: form.type,
      location: cleanedLocation,
      price: numericPrice,
      priceLabel: form.priceLabel.trim(),
      status: form.status,
      shortDescription:
        form.shortDescription.trim() ||
        "A listing managed by Mengistu dealer platform.",
      description:
        form.description.trim() ||
        "This listing can be updated by Mengistu from the admin panel.",
      features: featureList.length > 0 ? featureList : ["Managed Listing"],
      imageUrl: mainImage,
      imageAlt: form.imageAlt.trim() || cleanedTitle,
      galleryImages,
      galleryVideos: form.uploadedVideos,
    };

    if (editingId) {
      setAdminListings((previous) =>
        previous.map((listing) =>
          listing.id === editingId ? listingData : listing
        )
      );
      setSuccessMessage("Listing updated successfully.");
    } else {
      setAdminListings((previous) => [listingData, ...previous]);
      setSuccessMessage("New listing added successfully.");
    }

    setForm(emptyForm);
    setEditingId(null);
  }

  function editListing(listing: AdminListing) {
    setForm(makeFormFromListing(listing));
    setEditingId(listing.id);
    setSuccessMessage("Editing mode opened. Update the form and save.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteListing(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this listing from the admin preview?"
    );

    if (!confirmed) return;

    setAdminListings((previous) =>
      previous.filter((listing) => listing.id !== id)
    );

    if (editingId === id) resetForm();

    setSuccessMessage("Listing removed from preview.");
  }

  function changeStatus(id: string, status: Listing["status"]) {
    setAdminListings((previous) =>
      previous.map((listing) =>
        listing.id === id ? { ...listing, status } : listing
      )
    );

    setSuccessMessage("Listing status changed.");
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
                Admin Listings
              </p>
              <h1 className="font-heading max-w-4xl text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                Manage listings with images and videos.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-300">
                Add listings, upload many images, optionally upload videos, edit
                listing details, and update status from one admin page.
              </p>
            </div>

            <Link
              href="/explore"
              className="motion-button rounded-full px-6 py-3 text-sm font-black text-white shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
              }}
            >
              View Public Listings
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              ["Total Listings", adminListings.length],
              ["Available", availableCount],
              ["Booked", bookedCount],
              ["Media Files", mediaCount],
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

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.35fr]">
            <form
              onSubmit={handleSubmit}
              className="motion-card rounded-[2rem] border border-white/10 bg-white/[0.08] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.38)] backdrop-blur-2xl"
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                    Listing Form
                  </p>
                  <h2 className="mt-2 text-2xl font-black">
                    {editingId ? "Edit Listing" : "Add New Listing"}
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
                  <span className="text-sm font-bold text-gray-300">Title</span>
                  <input
                    value={form.title}
                    onChange={(event) => updateForm("title", event.target.value)}
                    placeholder="Modern 2 Bedroom Apartment"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Category
                    </span>
                    <select
                      value={form.category}
                      onChange={(event) =>
                        updateForm(
                          "category",
                          event.target.value as ListingCategory
                        )
                      }
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    >
                      {categories.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">Type</span>
                    <select
                      value={form.type}
                      onChange={(event) =>
                        updateForm("type", event.target.value as ListingType)
                      }
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    >
                      {types.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Location
                  </span>
                  <input
                    value={form.location}
                    onChange={(event) =>
                      updateForm("location", event.target.value)
                    }
                    placeholder="Addis Ababa, Bole"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Price Number
                    </span>
                    <input
                      value={form.price}
                      onChange={(event) =>
                        updateForm("price", event.target.value)
                      }
                      placeholder="700"
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>

                  <label className="grid gap-2">
                    <span className="text-sm font-bold text-gray-300">
                      Price Label
                    </span>
                    <input
                      value={form.priceLabel}
                      onChange={(event) =>
                        updateForm("priceLabel", event.target.value)
                      }
                      placeholder="$700 / month"
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                    />
                  </label>
                </div>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">Status</span>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateForm(
                        "status",
                        event.target.value as Listing["status"]
                      )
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
                    Short Description
                  </span>
                  <textarea
                    value={form.shortDescription}
                    onChange={(event) =>
                      updateForm("shortDescription", event.target.value)
                    }
                    placeholder="Short card description..."
                    rows={3}
                    className="resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Full Description
                  </span>
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Full listing description..."
                    rows={4}
                    className="resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Features
                  </span>
                  <input
                    value={form.features}
                    onChange={(event) =>
                      updateForm("features", event.target.value)
                    }
                    placeholder="2 Bedrooms, Balcony, Parking"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Image URL Optional
                  </span>
                  <input
                    value={form.imageUrl}
                    onChange={(event) =>
                      updateForm("imageUrl", event.target.value)
                    }
                    placeholder="https://..."
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-gray-300">
                    Image Alt Text
                  </span>
                  <input
                    value={form.imageAlt}
                    onChange={(event) =>
                      updateForm("imageAlt", event.target.value)
                    }
                    placeholder="Modern apartment living room"
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-red-400"
                  />
                </label>

                <div className="rounded-[1.6rem] border border-white/10 bg-black/25 p-5">
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">
                    Upload Media From Device
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Images and videos are optional. You can select many files.
                    Right now they are preview-only until backend storage is
                    added.
                  </p>

                  <div className="mt-5 grid gap-4">
                    <label className="grid gap-2">
                      <span className="text-sm font-bold text-gray-300">
                        Upload Images Optional
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none file:mr-4 file:rounded-full file:border-0 file:bg-red-600 file:px-4 file:py-2 file:text-sm file:font-black file:text-white hover:file:bg-red-700"
                      />
                    </label>

                    {form.uploadedImages.length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {form.uploadedImages.map((image, index) => (
                          <div
                            key={image}
                            className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]"
                          >
                            <img
                              src={image}
                              alt={`Uploaded preview ${index + 1}`}
                              className="h-36 w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeUploadedImage(index)}
                              className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-black text-white"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <label className="grid gap-2">
                      <span className="text-sm font-bold text-gray-300">
                        Upload Videos Optional
                      </span>
                      <input
                        type="file"
                        accept="video/*"
                        multiple
                        onChange={handleVideoUpload}
                        className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none file:mr-4 file:rounded-full file:border-0 file:bg-red-600 file:px-4 file:py-2 file:text-sm file:font-black file:text-white hover:file:bg-red-700"
                      />
                    </label>

                    {form.uploadedVideos.length > 0 && (
                      <div className="grid gap-3">
                        {form.uploadedVideos.map((video, index) => (
                          <div
                            key={video}
                            className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]"
                          >
                            <video
                              src={video}
                              controls
                              className="h-44 w-full bg-black object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeUploadedVideo(index)}
                              className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-black text-white"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="motion-button mt-2 rounded-full px-6 py-4 text-sm font-black text-white shadow-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  {editingId ? "Save Changes" : "Add Listing"}
                </button>
              </div>
            </form>

            <section className="motion-card motion-card-delay-2 rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-2xl">
              <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-gray-400">
                    Listing Database Preview
                  </p>
                  <h2 className="mt-2 text-2xl font-black">Current Listings</h2>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search listing..."
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  />

                  <select
                    value={categoryFilter}
                    onChange={(event) =>
                      setCategoryFilter(
                        event.target.value as "All" | ListingCategory
                      )
                    }
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  >
                    <option>All</option>
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4">
                {filteredListings.length === 0 ? (
                  <div className="rounded-[2rem] border border-white/10 bg-black/25 p-8 text-center text-gray-300">
                    No listing found.
                  </div>
                ) : (
                  filteredListings.map((listing, index) => (
                    <article
                      key={listing.id}
                      className={`motion-card motion-card-delay-${
                        (index % 6) + 1
                      } overflow-hidden rounded-[2rem] border border-white/10 bg-black/25 p-4 motion-hover-lift`}
                    >
                      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
                        <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/40">
                          <img
                            src={listing.imageUrl}
                            alt={listing.imageAlt}
                            className="h-40 w-full object-cover md:h-44"
                          />

                          <div className="grid grid-cols-3 gap-1 p-2">
                            {listing.galleryImages.slice(0, 3).map((image) => (
                              <img
                                key={image}
                                src={image}
                                alt={listing.imageAlt}
                                className="h-14 rounded-xl object-cover"
                              />
                            ))}
                          </div>

                          {listing.galleryVideos.length > 0 && (
                            <div className="px-3 pb-3 text-xs font-black text-red-100">
                              {listing.galleryVideos.length} video file
                              {listing.galleryVideos.length > 1 ? "s" : ""}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-black ${statusStyle(
                                  listing.status
                                )}`}
                              >
                                {listing.status}
                              </span>

                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black text-gray-200">
                                {listing.category}
                              </span>

                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-black text-gray-200">
                                {listing.type}
                              </span>
                            </div>

                            <h3 className="mt-4 text-2xl font-black">
                              {listing.title}
                            </h3>

                            <p className="mt-2 text-sm text-gray-400">
                              {listing.location}
                            </p>

                            <p
                              className="mt-3 text-xl font-black"
                              style={{ color: colors.brightRed }}
                            >
                              {listing.priceLabel}
                            </p>

                            <p className="mt-3 text-sm leading-6 text-gray-300">
                              {listing.shortDescription}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              {listing.features.slice(0, 4).map((feature) => (
                                <span
                                  key={feature}
                                  className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-bold text-gray-300"
                                >
                                  {feature}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                            <div className="flex flex-wrap gap-2">
                              {statuses.map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() => changeStatus(listing.id, status)}
                                  className={`rounded-full border px-3 py-2 text-xs font-black transition ${
                                    listing.status === status
                                      ? "border-red-400 bg-red-500/20 text-red-100"
                                      : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
                                  }`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => editListing(listing)}
                                className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                              >
                                Edit
                              </button>

                              <Link
                                href={`/listings/${listing.id}`}
                                className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white/15"
                              >
                                View
                              </Link>

                              <button
                                type="button"
                                onClick={() => deleteListing(listing.id)}
                                className="rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-black text-red-100 hover:bg-red-500/20"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="motion-card motion-card-delay-4 mt-8 rounded-[2rem] border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-2xl">
            <h3 className="text-xl font-black">Upload note</h3>
            <p className="mt-3 leading-7 text-red-100/90">
              Device image and video uploads are preview-only right now. When we
              add backend storage, these files will be uploaded permanently and
              shown in Explore/listing details for all users.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}