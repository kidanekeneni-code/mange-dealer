export const PRESENCE_CHANGE_EVENT = "mengistu:presence-changed";
export const TYPING_CHANGE_EVENT = "mengistu:typing-changed";

const DEMO_PRESENCE_KEY = "mengistuDemoPresence:v1";
const DEMO_TYPING_KEY = "mengistuDemoTyping:v1";
const ONLINE_WINDOW_MS = 90 * 1000;
const TYPING_TTL_MS = 6 * 1000;

type DemoPresenceStore = {
  adminAppearOnline: boolean;
  adminLastActiveMs: number;
  clientLastActive: Record<string, number>;
};

function readDemoPresence(): DemoPresenceStore {
  const defaults: DemoPresenceStore = {
    adminAppearOnline: true,
    adminLastActiveMs: Date.now(),
    clientLastActive: {
      "demo-preview-client": Date.now(),
    },
  };
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(DEMO_PRESENCE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DemoPresenceStore>;
    return {
      adminAppearOnline:
        typeof parsed.adminAppearOnline === "boolean"
          ? parsed.adminAppearOnline
          : true,
      adminLastActiveMs:
        typeof parsed.adminLastActiveMs === "number"
          ? parsed.adminLastActiveMs
          : Date.now(),
      clientLastActive:
        parsed.clientLastActive && typeof parsed.clientLastActive === "object"
          ? parsed.clientLastActive
          : defaults.clientLastActive,
    };
  } catch {
    return defaults;
  }
}

function writeDemoPresence(next: DemoPresenceStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_PRESENCE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota/access errors
  }
  window.dispatchEvent(new Event(PRESENCE_CHANGE_EVENT));
}

export function getDemoAdminAppearOnline(): boolean {
  return readDemoPresence().adminAppearOnline;
}

export function getDemoAdminIsOnline(): boolean {
  const store = readDemoPresence();
  if (!store.adminAppearOnline) return false;
  return (
    store.adminLastActiveMs > 0 &&
    Date.now() - store.adminLastActiveMs <= ONLINE_WINDOW_MS
  );
}

export function setDemoAdminAppearOnline(appearOnline: boolean): void {
  const store = readDemoPresence();
  writeDemoPresence({
    ...store,
    adminAppearOnline: appearOnline,
    adminLastActiveMs: appearOnline ? Date.now() : 0,
  });
}

export function recordDemoPresenceHeartbeat(
  userId: string,
  role: "client" | "admin",
  offline = false,
): void {
  const store = readDemoPresence();
  if (role === "admin") {
    writeDemoPresence({
      ...store,
      adminLastActiveMs: offline ? 0 : Date.now(),
    });
    return;
  }
  writeDemoPresence({
    ...store,
    clientLastActive: {
      ...store.clientLastActive,
      [userId]: offline ? 0 : Date.now(),
    },
  });
}

export function getDemoClientIsOnline(clientId: string): boolean {
  const store = readDemoPresence();
  const ts = store.clientLastActive[clientId];
  return typeof ts === "number" && ts > 0 && Date.now() - ts <= ONLINE_WINDOW_MS;
}

export function setDemoTyping(
  clientId: string,
  role: "client" | "admin",
  isTyping: boolean,
): void {
  if (typeof window === "undefined" || !clientId) return;
  try {
    const raw = window.localStorage.getItem(DEMO_TYPING_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    const key = `${clientId}:${role}`;
    if (isTyping) {
      map[key] = Date.now() + TYPING_TTL_MS;
    } else {
      delete map[key];
    }
    window.localStorage.setItem(DEMO_TYPING_KEY, JSON.stringify(map));
    window.dispatchEvent(new Event(TYPING_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function getDemoIsTyping(
  clientId: string,
  role: "client" | "admin",
): boolean {
  if (typeof window === "undefined" || !clientId) return false;
  try {
    const raw = window.localStorage.getItem(DEMO_TYPING_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, number>;
    const expiresAt = map[`${clientId}:${role}`];
    return typeof expiresAt === "number" && Date.now() <= expiresAt;
  } catch {
    return false;
  }
}
