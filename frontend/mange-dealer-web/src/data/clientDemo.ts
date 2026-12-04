import type {
  ApiClientRequest,
  ApiMeeting,
  ApiNotification,
} from "../lib/api";

/**
 * Strictly used ONLY when NEXT_PUBLIC_API_URL is unset and the user explicitly
 * enters Demo Preview Mode from /login. Never shown when a live API is configured.
 */
export const DEMO_REQUESTS_STORAGE_KEY = "mengistuDemoRequests";
export const DEMO_MEETINGS_STORAGE_KEY = "mengistuDemoMeetings";
export const DEMO_NOTIFICATIONS_STORAGE_KEY = "mengistuDemoNotifications";

export const initialDemoRequests: ApiClientRequest[] = [
  {
    id: "demo-req-001",
    listing_id: "bole-modern-apartment",
    client_name: "Demo Preview Client",
    phone: "+251 900 000 000",
    email: "demo.client@mengistu.preview",
    preferred_contact_method: "phone",
    request_type: "viewing",
    category: "real_estate",
    location: "Bole, Addis Ababa",
    budget: "$950 / month",
    preferred_date: "2027-01-15",
    preferred_time: "10:30",
    message:
      "Demo preview request: interested in viewing the 2-bedroom furnished apartment in Bole.",
    status: "approved",
    created_at: "2026-12-01T09:00:00.000Z",
    listings: {
      id: "bole-modern-apartment",
      title: "Bole Modern 2-Bedroom Apartment",
      category: "real_estate",
      listing_type: "rent",
      price: 950,
      currency: "USD",
      city: "Addis Ababa",
      status: "published",
    },
  },
];

export const initialDemoMeetings: ApiMeeting[] = [
  {
    id: "demo-mtg-001",
    request_id: "demo-req-001",
    listing_id: "bole-modern-apartment",
    client_name: "Demo Preview Client",
    phone: "+251 900 000 000",
    meeting_type: "viewing",
    mode: "in_person",
    scheduled_date: "2027-01-18",
    scheduled_time: "14:00",
    location: "Bole Medhanialem, Addis Ababa",
    map_link: null,
    note: "Demo preview viewing appointment with Mengistu.",
    status: "scheduled",
    created_at: "2026-12-01T10:30:00.000Z",
    listings: {
      id: "bole-modern-apartment",
      title: "Bole Modern 2-Bedroom Apartment",
      city: "Addis Ababa",
      category: "real_estate",
      listing_type: "rent",
    },
  },
];

export const initialDemoNotifications: ApiNotification[] = [
  {
    id: "demo-notif-001",
    user_id: "demo-preview-client",
    type: "request_status",
    priority: "high",
    title: "Demo Preview: Viewing Request Approved",
    message:
      "Your viewing request for Bole Modern 2-Bedroom Apartment is marked approved in Demo Preview Mode.",
    action_href: "/dashboard/meetings",
    is_read: false,
    read_at: null,
    created_at: "2026-12-01T10:35:00.000Z",
  },
  {
    id: "demo-notif-002",
    user_id: "demo-preview-client",
    type: "meeting_scheduled",
    priority: "medium",
    title: "Demo Preview: Meeting Scheduled",
    message:
      "An in-person viewing is scheduled for 2027-01-18 at 14:00 in Bole Medhanialem.",
    action_href: "/dashboard/meetings",
    is_read: true,
    read_at: "2026-12-01T11:00:00.000Z",
    created_at: "2026-12-01T10:36:00.000Z",
  },
];

export function loadDemoItems<T>(storageKey: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function saveDemoItems<T>(storageKey: string, items: T[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}
