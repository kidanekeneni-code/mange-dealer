import type {
  ApiAdminContactSettingsRecord,
  ApiAdminNote,
  ApiAuditLog,
  ApiChatMessage,
  ApiClientRequest,
  ApiListing,
  ApiMeeting,
  ApiNotification,
  ApiWantedPropertyType,
  ApiWantedRequest,
} from "../lib/api";
import {
  DEMO_NOTIFICATIONS_STORAGE_KEY,
  initialDemoNotifications,
  loadDemoItems,
  saveDemoItems,
} from "./clientDemo";

/**
 * Strictly used ONLY when NEXT_PUBLIC_API_URL is unset and the user explicitly
 * enters Admin Demo Preview Mode from /login. Never used when a live API is configured.
 */
export const DEMO_ADMIN_LISTINGS_KEY = "mengistuDemoAdminListings";
export const DEMO_ADMIN_REQUESTS_KEY = "mengistuDemoAdminRequests";
export const DEMO_ADMIN_MEETINGS_KEY = "mengistuDemoAdminMeetings";
export const DEMO_ADMIN_SETTINGS_KEY = "mengistuDemoAdminSettings";
export const DEMO_ADMIN_AUDIT_KEY = "mengistuDemoAdminAuditLogs";
export const DEMO_ADMIN_NOTIFS_KEY = "mengistuDemoAdminNotifications";
export const DEMO_ADMIN_CLIENTS_KEY = "mengistuDemoAdminClients";
export const DEMO_ADMIN_CLIENT_SAVED_KEY = "mengistuDemoAdminClientSaved";
export const DEMO_ADMIN_CLIENT_NOTIFS_KEY = "mengistuDemoAdminClientNotifs";
export const DEMO_ADMIN_EMAIL_REPLIES_KEY = "mengistuDemoAdminEmailReplies";
export const DEMO_ADMIN_NOTES_KEY = "mengistuDemoAdminNotes";
export const DEMO_ADMIN_WANTED_KEY = "mengistuDemoWantedRequests";
export const DEMO_CHAT_MESSAGES_KEY = "mengistuDemoChatMessages";

function formatDemoDateOffset(daysFromToday: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromToday);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDemoIsoOffset(hoursFromNow: number): string {
  return new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
}

export type DemoEmailReplyRecord = {
  id: string;
  targetKind: "request" | "meeting";
  targetId: string;
  clientEmail: string | null;
  decision: "approve" | "reject";
  language: string;
  subject: string;
  body: string;
  mode: "live" | "preview";
  sentAt: string;
};

export type AdminClientRecord = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  status: "active" | "inactive";
  is_online?: boolean;
  created_at: string;
};

export const initialDemoAdminListings: ApiListing[] = [
  {
    id: "demo-lst-001",
    title: "Bole Modern 2-Bedroom Apartment (Demo)",
    slug: "bole-modern-2-bedroom-apartment-demo",
    description:
      "Bright modern furnished apartment in Bole with secure parking, elevator access, and reliable utilities.",
    category: "real_estate",
    listing_type: "rent",
    price: 950,
    currency: "USD",
    city: "Addis Ababa",
    region: "Bole",
    address: "Bole Medhanialem",
    status: "published",
    featured: true,
    created_by: "demo-preview-admin",
    published_at: "2026-11-20T08:00:00.000Z",
    created_at: "2026-11-20T08:00:00.000Z",
    updated_at: "2026-11-20T08:00:00.000Z",
    property_details: {
      listing_id: "demo-lst-001",
      property_type: "Apartment",
      bedrooms: 2,
      bathrooms: 2,
      area_sqm: 135,
      furnished: true,
      parking_spaces: 1,
    },
    listing_media: [
      {
        id: "demo-med-001",
        listing_id: "demo-lst-001",
        media_type: "image",
        storage_path: "demo/apt-1.jpg",
        alt_text: "Living room",
        sort_order: 0,
        is_cover: true,
        created_at: "2026-11-20T08:01:00.000Z",
        publicUrl:
          "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
      },
    ],
  },
  {
    id: "demo-lst-002",
    title: "Toyota Land Cruiser Prado 2021 (Demo)",
    slug: "toyota-land-cruiser-prado-2021-demo",
    description:
      "Well-maintained Toyota Land Cruiser Prado in clean condition, inspected and ready for direct sale.",
    category: "vehicle",
    listing_type: "sale",
    price: 68000,
    currency: "USD",
    city: "Addis Ababa",
    region: "Kirkos",
    address: "Kazanchis",
    status: "draft",
    featured: false,
    created_by: "demo-preview-admin",
    published_at: null,
    created_at: "2026-11-28T11:30:00.000Z",
    updated_at: "2026-11-28T11:30:00.000Z",
    vehicle_details: {
      listing_id: "demo-lst-002",
      make: "Toyota",
      model: "Land Cruiser Prado",
      year: 2021,
      mileage_km: 34000,
      fuel_type: "Diesel",
      transmission: "Automatic",
      condition: "Used - Excellent",
    },
    listing_media: [
      {
        id: "demo-med-002",
        listing_id: "demo-lst-002",
        media_type: "image",
        storage_path: "demo/suv-1.jpg",
        alt_text: "Toyota Prado exterior",
        sort_order: 0,
        is_cover: true,
        created_at: "2026-11-28T11:31:00.000Z",
        publicUrl:
          "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=80",
      },
    ],
  },
  {
    id: "demo-lst-003",
    title: "CMC Family Villa 4-Bedroom (Demo)",
    slug: "cmc-family-villa-4-bedroom-demo",
    description:
      "Spacious family home in CMC with private garden, modern kitchen, and two covered parking bays.",
    category: "real_estate",
    listing_type: "sale",
    price: 295000,
    currency: "USD",
    city: "Addis Ababa",
    region: "Yeka",
    address: "CMC Michael",
    status: "published",
    featured: true,
    created_by: "demo-preview-admin",
    published_at: formatDemoIsoOffset(-120),
    created_at: formatDemoIsoOffset(-140),
    updated_at: formatDemoIsoOffset(-72),
    property_details: {
      listing_id: "demo-lst-003",
      property_type: "House",
      bedrooms: 4,
      bathrooms: 3,
      area_sqm: 280,
      furnished: false,
      parking_spaces: 2,
    },
    listing_media: [],
  },
  {
    id: "demo-lst-004",
    title: "Hyundai Tucson 2022 Hybrid (Demo)",
    slug: "hyundai-tucson-2022-hybrid-demo",
    description:
      "Clean city SUV with full service history and verified import papers.",
    category: "vehicle",
    listing_type: "sale",
    price: 42000,
    currency: "USD",
    city: "Addis Ababa",
    region: "Bole",
    address: "Bole Atlas",
    status: "sold",
    featured: false,
    created_by: "demo-preview-admin",
    published_at: formatDemoIsoOffset(-360),
    created_at: formatDemoIsoOffset(-380),
    updated_at: formatDemoIsoOffset(-48),
    vehicle_details: {
      listing_id: "demo-lst-004",
      make: "Hyundai",
      model: "Tucson",
      year: 2022,
      mileage_km: 19500,
      fuel_type: "Hybrid",
      transmission: "Automatic",
      condition: "Used - Excellent",
    },
    listing_media: [],
  },
];

export const initialDemoAdminRequests: ApiClientRequest[] = [
  {
    id: "demo-areq-001",
    user_id: "demo-client-1",
    listing_id: "demo-lst-001",
    client_name: "Abel Tesfaye (Demo)",
    phone: "+251 911 000 111",
    email: "abel.demo@example.com",
    preferred_contact_method: "whatsapp",
    request_type: "viewing",
    category: "real_estate",
    location: "Bole, Addis Ababa",
    budget: "$950 / month",
    preferred_date: formatDemoDateOffset(0),
    preferred_time: "10:30",
    message: "Demo request: would like to inspect the apartment today.",
    status: "pending",
    admin_notes: null,
    created_at: formatDemoIsoOffset(-30),
    listings: {
      id: "demo-lst-001",
      title: "Bole Modern 2-Bedroom Apartment (Demo)",
      category: "real_estate",
      listing_type: "rent",
      price: 950,
      currency: "USD",
      city: "Addis Ababa",
      status: "published",
    },
  },
  {
    id: "demo-areq-003",
    user_id: "demo-client-3",
    listing_id: "demo-lst-003",
    client_name: "Dawit Kebede (Demo)",
    phone: "+251 933 000 333",
    email: "dawit.demo@example.com",
    preferred_contact_method: "phone",
    request_type: "viewing",
    category: "real_estate",
    location: "CMC, Addis Ababa",
    budget: "$295,000",
    preferred_date: formatDemoDateOffset(3),
    preferred_time: "11:00",
    message: "Demo request: interested in visiting the 4-bedroom CMC villa this week.",
    status: "pending",
    admin_notes: null,
    created_at: formatDemoIsoOffset(-2),
    listings: {
      id: "demo-lst-003",
      title: "CMC Family Villa 4-Bedroom (Demo)",
      category: "real_estate",
      listing_type: "sale",
      price: 295000,
      currency: "USD",
      city: "Addis Ababa",
      status: "published",
    },
  },
  {
    id: "demo-areq-002",
    user_id: "demo-client-2",
    listing_id: "demo-lst-002",
    client_name: "Sara Alemu (Demo)",
    phone: "+251 922 000 222",
    email: "sara.demo@example.com",
    preferred_contact_method: "phone",
    request_type: "purchase",
    category: "vehicle",
    location: "Addis Ababa",
    budget: "$68,000",
    preferred_date: formatDemoDateOffset(0),
    preferred_time: "14:30",
    message: "Demo request: interested in inspecting the Toyota Prado for purchase.",
    status: "approved",
    admin_notes: "Initial call completed; schedule in-person inspection.",
    created_at: formatDemoIsoOffset(-60),
    listings: {
      id: "demo-lst-002",
      title: "Toyota Land Cruiser Prado 2021 (Demo)",
      category: "vehicle",
      listing_type: "sale",
      price: 68000,
      currency: "USD",
      city: "Addis Ababa",
      status: "draft",
    },
  },
  {
    id: "demo-areq-004",
    user_id: "demo-client-4",
    listing_id: "demo-lst-004",
    client_name: "Hana Bekele (Demo)",
    phone: "+251 944 000 444",
    email: "hana.demo@example.com",
    preferred_contact_method: "email",
    request_type: "purchase",
    category: "vehicle",
    location: "Bole, Addis Ababa",
    budget: "$42,000",
    preferred_date: formatDemoDateOffset(-4),
    preferred_time: "15:00",
    message: "Demo request: completed inspection and purchase inquiry for Hyundai Tucson.",
    status: "completed",
    admin_notes: "Deal completed smoothly.",
    created_at: formatDemoIsoOffset(-190),
    listings: {
      id: "demo-lst-004",
      title: "Hyundai Tucson 2022 Hybrid (Demo)",
      category: "vehicle",
      listing_type: "sale",
      price: 42000,
      currency: "USD",
      city: "Addis Ababa",
      status: "sold",
    },
  },
];

export const initialDemoAdminMeetings: ApiMeeting[] = [
  {
    id: "demo-amtg-001",
    request_id: "demo-areq-002",
    user_id: "demo-client-2",
    listing_id: "demo-lst-002",
    client_name: "Sara Alemu (Demo)",
    phone: "+251 922 000 222",
    meeting_type: "Vehicle Inspection",
    mode: "in_person",
    scheduled_date: formatDemoDateOffset(0),
    scheduled_time: "14:30",
    location: "Kazanchis, Addis Ababa",
    map_link: "https://www.openstreetmap.org/search?query=Addis+Ababa",
    deal_deadline: formatDemoDateOffset(1),
    note: "Demo preview meeting: bring vehicle inspection papers.",
    status: "scheduled",
    created_at: formatDemoIsoOffset(-24),
    listings: {
      id: "demo-lst-002",
      title: "Toyota Land Cruiser Prado 2021 (Demo)",
      city: "Addis Ababa",
      category: "vehicle",
      listing_type: "sale",
    },
  },
  {
    id: "demo-amtg-002",
    request_id: "demo-areq-003",
    user_id: "demo-client-3",
    listing_id: "demo-lst-003",
    client_name: "Dawit Kebede (Demo)",
    phone: "+251 933 000 333",
    meeting_type: "Property Viewing",
    mode: "in_person",
    scheduled_date: formatDemoDateOffset(3),
    scheduled_time: "11:00",
    location: "CMC Michael, Addis Ababa",
    map_link: "https://www.openstreetmap.org/search?query=CMC+Addis+Ababa",
    deal_deadline: formatDemoDateOffset(5),
    note: "Demo preview meeting: walkthrough of 4-bedroom villa.",
    status: "scheduled",
    created_at: formatDemoIsoOffset(-10),
    listings: {
      id: "demo-lst-003",
      title: "CMC Family Villa 4-Bedroom (Demo)",
      city: "Addis Ababa",
      category: "real_estate",
      listing_type: "sale",
    },
  },
  {
    id: "demo-amtg-003",
    request_id: null,
    user_id: "demo-client-4",
    listing_id: "demo-lst-001",
    client_name: "Hana Bekele (Demo)",
    phone: "+251 944 000 444",
    meeting_type: "Contract Follow-up",
    mode: "in_person",
    scheduled_date: formatDemoDateOffset(12),
    scheduled_time: "15:30",
    location: "Bole Medhanialem, Addis Ababa",
    map_link: "https://www.openstreetmap.org/search?query=Bole+Addis+Ababa",
    deal_deadline: formatDemoDateOffset(16),
    note: "Demo preview meeting: review lease terms and handover schedule.",
    status: "scheduled",
    created_at: formatDemoIsoOffset(-72),
    listings: {
      id: "demo-lst-001",
      title: "Bole Modern 2-Bedroom Apartment (Demo)",
      city: "Addis Ababa",
      category: "real_estate",
      listing_type: "rent",
    },
  },
];

export const initialDemoAdminNotes: ApiAdminNote[] = [
  {
    id: "demo-note-001",
    admin_id: "demo-preview-admin",
    content: "Bring keys and ownership verification folder for Sara's Prado inspection at 14:30.",
    note_date: formatDemoDateOffset(0),
    created_at: formatDemoIsoOffset(-1),
  },
  {
    id: "demo-note-002",
    admin_id: "demo-preview-admin",
    content: "Call Abel back about the Bole apartment viewing slot before noon.",
    note_date: formatDemoDateOffset(0),
    created_at: formatDemoIsoOffset(-4),
  },
];

export const initialDemoAdminSettings: ApiAdminContactSettingsRecord = {
  id: "demo-settings-001",
  phone: "+251 900 000 000",
  whatsapp: "+251 900 000 000",
  email: "mengistu.demo@example.com",
  telegram: "@mengistu_demo",
  facebook: "https://facebook.com/mengistu-demo",
  instagram: "https://instagram.com/mengistu-demo",
  tiktok: "",
  youtube: "",
  office_location: "Bole, Addis Ababa, Ethiopia",
  working_hours: "Mon–Sat, 9:00 AM – 6:00 PM",
  short_note:
    "Demo preview contact details. Final price discussion happens directly with Mengistu.",
  published_fields: [
    "phone",
    "whatsapp",
    "email",
    "office_location",
    "working_hours",
    "short_note",
  ],
  updated_at: "2026-12-01T10:00:00.000Z",
};

export const initialDemoAuditLogs: ApiAuditLog[] = [
  {
    id: "demo-aud-001",
    actor_id: "demo-preview-admin",
    action: "listing.status_changed",
    entity_type: "listing",
    entity_id: "demo-lst-001",
    metadata: { previousStatus: "draft", newStatus: "published" },
    created_at: "2026-12-01T10:20:00.000Z",
    app_users: {
      id: "demo-preview-admin",
      full_name: "Mengistu (Demo Preview Admin)",
      email: "demo.admin@mengistu.preview",
      role: "admin",
    },
  },
  {
    id: "demo-aud-002",
    actor_id: "demo-preview-admin",
    action: "request.status_changed",
    entity_type: "client_request",
    entity_id: "demo-areq-002",
    metadata: { previousStatus: "pending", newStatus: "approved" },
    created_at: "2026-12-01T10:05:00.000Z",
    app_users: {
      id: "demo-preview-admin",
      full_name: "Mengistu (Demo Preview Admin)",
      email: "demo.admin@mengistu.preview",
      role: "admin",
    },
  },
];

export const initialDemoAdminNotifications: ApiNotification[] = [
  {
    id: "demo-anotif-001",
    user_id: "demo-preview-admin",
    type: "request",
    priority: "high",
    title: "Demo Preview: New viewing request",
    message:
      "Abel Tesfaye (Demo) submitted a viewing request for Bole Modern 2-Bedroom Apartment.",
    action_href: "/admin/requests",
    is_read: false,
    read_at: null,
    created_at: "2026-12-01T08:16:00.000Z",
  },
];

export const initialDemoAdminClients: AdminClientRecord[] = [
  {
    id: "demo-preview-client",
    full_name: "Demo Preview Client",
    email: "demo.client@mengistu.preview",
    phone: "+251 900 000 000",
    status: "active",
    created_at: "2026-11-10T08:00:00.000Z",
  },
  {
    id: "demo-client-1",
    full_name: "Abel Tesfaye (Demo)",
    email: "abel.demo@example.com",
    phone: "+251 911 000 111",
    status: "active",
    created_at: "2026-11-12T09:30:00.000Z",
  },
  {
    id: "demo-client-2",
    full_name: "Sara Alemu (Demo)",
    email: "sara.demo@example.com",
    phone: "+251 922 000 222",
    status: "active",
    created_at: "2026-11-18T14:15:00.000Z",
  },
  {
    id: "demo-client-3",
    full_name: "Dawit Kebede (Demo)",
    email: "dawit.demo@example.com",
    phone: "+251 933 000 333",
    status: "active",
    created_at: "2026-11-24T11:05:00.000Z",
  },
  {
    id: "demo-client-4",
    full_name: "Hana Bekele (Demo)",
    email: "hana.demo@example.com",
    phone: "+251 944 000 444",
    status: "inactive",
    created_at: "2026-11-29T16:40:00.000Z",
  },
];

export const initialDemoClientSavedListings: Record<string, string[]> = {
  "demo-client-1": ["apt-001", "house-001"],
  "demo-client-2": ["demo-lst-002", "car-001"],
  "demo-client-3": ["land-001"],
  "demo-client-4": [],
};

export const initialDemoClientNotifications: ApiNotification[] = [
  {
    id: "demo-cnotif-001",
    user_id: "demo-client-1",
    type: "request_received",
    priority: "medium",
    title: "Viewing request received",
    message:
      "Your viewing request for Bole Modern 2-Bedroom Apartment (Demo) has been received and is pending review.",
    action_href: "/dashboard/requests",
    is_read: false,
    read_at: null,
    created_at: "2026-12-01T08:16:00.000Z",
  },
  {
    id: "demo-cnotif-002",
    user_id: "demo-client-2",
    type: "request_status",
    priority: "high",
    title: "Purchase request approved",
    message:
      "Your purchase inquiry for Toyota Land Cruiser Prado 2021 (Demo) has been approved by Mengistu.",
    action_href: "/dashboard/requests",
    is_read: true,
    read_at: "2026-12-01T10:10:00.000Z",
    created_at: "2026-12-01T09:50:00.000Z",
  },
  {
    id: "demo-cnotif-003",
    user_id: "demo-client-2",
    type: "meeting_scheduled",
    priority: "high",
    title: "Vehicle inspection scheduled",
    message:
      "Your in-person vehicle inspection is scheduled for 2027-01-24 at 14:30 in Kazanchis, Addis Ababa.",
    action_href: "/dashboard/meetings",
    is_read: false,
    read_at: null,
    created_at: "2026-12-01T10:16:00.000Z",
  },
  {
    id: "demo-cnotif-004",
    user_id: "demo-client-3",
    type: "account_welcome",
    priority: "low",
    title: "Welcome to Mengistu",
    message:
      "Your client account is active. Save listings or send a viewing request anytime.",
    action_href: "/explore",
    is_read: true,
    read_at: "2026-11-24T12:00:00.000Z",
    created_at: "2026-11-24T11:06:00.000Z",
  },
];

export const initialDemoWantedRequests: ApiWantedRequest[] = [
  {
    id: "demo-wanted-001",
    user_id: "demo-preview-client",
    property_type: "house",
    listing_type: "sale",
    place: "Bole",
    budget: 22000000,
    budget_text: "ETB 15,000,000 – 30,000,000",
    bedrooms: 3,
    details_text: null,
    deadline_date: null,
    deadline_option: "within_1_month",
    message:
      "Looking for a clean 3+ bedroom family house in Bole or nearby with parking space.",
    language: "English",
    client_name: "Demo Preview Client",
    client_email: "demo.client@mengistu.preview",
    client_phone: "+251 900 000 000",
    status: "open",
    created_at: formatDemoIsoOffset(-14),
    app_users: {
      id: "demo-preview-client",
      full_name: "Demo Preview Client",
      email: "demo.client@mengistu.preview",
      phone: "+251 900 000 000",
    },
  },
  {
    id: "demo-wanted-002",
    user_id: "demo-client-2",
    property_type: "car",
    listing_type: "sale",
    place: "Addis Ababa",
    budget: 5000000,
    budget_text: "Under ETB 5,000,000",
    bedrooms: null,
    details_text: "not_important",
    deadline_date: formatDemoDateOffset(21),
    deadline_option: null,
    message:
      "Interested in a well-maintained automatic Toyota SUV for family use.",
    language: "English",
    client_name: "Sara Alemu (Demo)",
    client_email: "sara.demo@example.com",
    client_phone: "+251 922 000 222",
    status: "open",
    created_at: formatDemoIsoOffset(-5),
    app_users: {
      id: "demo-client-2",
      full_name: "Sara Alemu (Demo)",
      email: "sara.demo@example.com",
      phone: "+251 922 000 222",
    },
  },
];

export const initialDemoChatMessages: ApiChatMessage[] = [
  {
    id: "demo-chat-001",
    client_user_id: "demo-preview-client",
    sender_user_id: "demo-preview-client",
    sender_role: "client",
    sender_name: "Demo Preview Client",
    message:
      "Hello Mengistu, could you tell me if the 3-bedroom villa in Bole is still available for viewing this week?",
    language: "English",
    is_read_by_admin: true,
    created_at: formatDemoIsoOffset(-4),
  },
  {
    id: "demo-chat-002",
    client_user_id: "demo-preview-client",
    sender_user_id: "demo-preview-admin",
    sender_role: "admin",
    sender_name: "Mengistu",
    message:
      "Yes, it is available! Let me know which day works best for you or send a viewing request from the listing page.",
    language: "English",
    is_read_by_admin: true,
    created_at: formatDemoIsoOffset(-2),
  },
];

function normalizeDemoListingWantedType(
  listing: ApiListing,
): ApiWantedPropertyType | null {
  if (listing.category === "vehicle") return "car";
  const prop = Array.isArray(listing.property_details)
    ? listing.property_details[0]
    : listing.property_details;
  const normalized = (prop?.property_type ?? "").trim().toLowerCase();
  if (!normalized || normalized.includes("house") || normalized.includes("villa")) {
    return "house";
  }
  if (normalized.includes("apartment") || normalized.includes("condo")) {
    return "apartment";
  }
  if (normalized.includes("land") || normalized.includes("plot")) {
    return "land";
  }
  return "house";
}

export function doesDemoWantedMatchListing(
  wanted: ApiWantedRequest,
  listing: ApiListing,
): boolean {
  const listingTypeNorm = normalizeDemoListingWantedType(listing);
  if (!listingTypeNorm || listingTypeNorm !== wanted.property_type) {
    return false;
  }

  if (
    (wanted.listing_type === "sale" || wanted.listing_type === "rent") &&
    wanted.listing_type !== listing.listing_type
  ) {
    return false;
  }

  const wantedPlace = (wanted.place ?? "").trim().toLowerCase();
  if (wantedPlace) {
    const candidates = [listing.city, listing.region, listing.address]
      .filter((v): v is string => Boolean(v && v.trim()))
      .map((v) => v.trim().toLowerCase());
    const placeMatch = candidates.some(
      (c) => c === wantedPlace || c.includes(wantedPlace) || wantedPlace.includes(c),
    );
    if (!placeMatch) {
      return false;
    }
  }

  if (wanted.budget != null && Number.isFinite(Number(wanted.budget)) && Number(wanted.budget) > 0) {
    if (Number(listing.price) > Number(wanted.budget)) {
      return false;
    }
  }

  if (
    (wanted.property_type === "house" || wanted.property_type === "apartment") &&
    wanted.bedrooms != null &&
    Number(wanted.bedrooms) > 0
  ) {
    const prop = Array.isArray(listing.property_details)
      ? listing.property_details[0]
      : listing.property_details;
    if (prop?.bedrooms == null || Number(prop.bedrooms) < Number(wanted.bedrooms)) {
      return false;
    }
  }

  return true;
}

export function loadAdminDemoData<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveAdminDemoData<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function readDemoNotificationsForClient(
  clientId: string,
): ApiNotification[] {
  const adminClientNotifs = loadAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    initialDemoClientNotifications,
  ).filter((n) => n.user_id === clientId);

  const clientNotifs = loadDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    initialDemoNotifications,
  ).filter((n) => n.user_id === clientId);

  const seen = new Set<string>();
  return [...adminClientNotifs, ...clientNotifs]
    .filter((n) => {
      if (seen.has(n.id)) return false;
      seen.add(n.id);
      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
}

export function markDemoNotificationReadForClient(
  id: string,
): void {
  const nowIso = new Date().toISOString();
  const adminClientNotifs = loadAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    initialDemoClientNotifications,
  );
  saveAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    adminClientNotifs.map((n) =>
      n.id === id ? { ...n, is_read: true, read_at: n.read_at ?? nowIso } : n,
    ),
  );

  const clientNotifs = loadDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    initialDemoNotifications,
  );
  saveDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    clientNotifs.map((n) =>
      n.id === id ? { ...n, is_read: true, read_at: n.read_at ?? nowIso } : n,
    ),
  );
}

export function markAllDemoNotificationsReadForClient(
  clientId: string,
): void {
  const nowIso = new Date().toISOString();
  const adminClientNotifs = loadAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    initialDemoClientNotifications,
  );
  saveAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    adminClientNotifs.map((n) =>
      n.user_id === clientId
        ? { ...n, is_read: true, read_at: n.read_at ?? nowIso }
        : n,
    ),
  );

  const clientNotifs = loadDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    initialDemoNotifications,
  );
  saveDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    clientNotifs.map((n) =>
      n.user_id === clientId
        ? { ...n, is_read: true, read_at: n.read_at ?? nowIso }
        : n,
    ),
  );
}

export function deleteDemoNotificationForClient(id: string): void {
  const adminClientNotifs = loadAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    initialDemoClientNotifications,
  );
  saveAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    adminClientNotifs.filter((n) => n.id !== id),
  );

  const clientNotifs = loadDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    initialDemoNotifications,
  );
  saveDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    clientNotifs.filter((n) => n.id !== id),
  );
}

export function clearDemoNotificationsForClient(clientId: string): void {
  const adminClientNotifs = loadAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    initialDemoClientNotifications,
  );
  saveAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    adminClientNotifs.filter((n) => n.user_id !== clientId),
  );

  const clientNotifs = loadDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    initialDemoNotifications,
  );
  saveDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    clientNotifs.filter((n) => n.user_id !== clientId),
  );
}
