import {
  DEMO_ADMIN_CLIENT_NOTIFS_KEY,
  DEMO_ADMIN_EMAIL_REPLIES_KEY,
  initialDemoClientNotifications,
  loadAdminDemoData,
  saveAdminDemoData,
  type DemoEmailReplyRecord,
} from "../data/adminDemo";
import {
  DEMO_NOTIFICATIONS_STORAGE_KEY,
  initialDemoNotifications,
  loadDemoItems,
  saveDemoItems,
} from "../data/clientDemo";
import type { ReplySendResult } from "../components/AdminClientReplyModal";
import { ApiClientError, type ApiNotification } from "./api";
import type {
  BuiltClientReply,
  ReplyDecision,
  ReplyTargetContext,
} from "./clientReplyEmail";
import type { Language } from "./language";

export async function deliverClientReplyEmail(params: {
  target: ReplyTargetContext;
  decision: ReplyDecision;
  language: Language;
  built: BuiltClientReply;
  isDemoMode: boolean;
  statusUpdated: boolean;
  notificationCreated?: boolean;
}): Promise<ReplySendResult> {
  const {
    target,
    decision,
    language,
    built,
    isDemoMode,
    statusUpdated,
    notificationCreated,
  } = params;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new ApiClientError(
      0,
      "You are offline. Please check your internet connection and try again.",
      "offline",
    );
  }

  let response: Response;
  try {
    response = await fetch("/api/admin/reply-email", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: JSON.stringify({
        to: target.clientEmail ?? "",
        subject: built.subject,
        text: built.body,
      }),
    });
  } catch {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      throw new ApiClientError(
        0,
        "You are offline. Please check your internet connection and try again.",
        "offline",
      );
    }
    throw new ApiClientError(
      0,
      "We could not connect right now. Please check your internet connection and try again.",
      "network",
    );
  }

  const data = (await response.json().catch(() => null)) as {
    ok?: boolean;
    mode?: "live" | "preview";
    error?: string;
    to?: string | null;
  } | null;

  if (!response.ok || !data?.ok) {
    throw new ApiClientError(
      response.status,
      "Your reply could not be sent right now. Please try again.",
      "http",
    );
  }

  const mode: "live" | "preview" = data.mode === "live" ? "live" : "preview";
  const sentAt = new Date().toISOString();

  if (isDemoMode) {
    const newNotification: ApiNotification = {
      id: `demo-reply-notif-${Date.now()}`,
      user_id: target.userId || "demo-preview-client",
      type: target.kind === "meeting" ? "meeting_reply" : "request_status",
      priority: "high",
      title: built.notificationTitle,
      message: built.notificationMessage,
      action_href:
        target.kind === "meeting"
          ? "/dashboard/meetings"
          : "/dashboard/requests",
      is_read: false,
      read_at: null,
      created_at: sentAt,
    };

    const existingAdminClientNotifs = loadAdminDemoData(
      DEMO_ADMIN_CLIENT_NOTIFS_KEY,
      initialDemoClientNotifications,
    );
    saveAdminDemoData(DEMO_ADMIN_CLIENT_NOTIFS_KEY, [
      newNotification,
      ...existingAdminClientNotifs,
    ]);

    const existingClientNotifs = loadDemoItems(
      DEMO_NOTIFICATIONS_STORAGE_KEY,
      initialDemoNotifications,
    );
    saveDemoItems(DEMO_NOTIFICATIONS_STORAGE_KEY, [
      { ...newNotification, user_id: "demo-preview-client" },
      ...existingClientNotifs,
    ]);

    const existingReplies = loadAdminDemoData<DemoEmailReplyRecord[]>(
      DEMO_ADMIN_EMAIL_REPLIES_KEY,
      [],
    );
    const replyRecord: DemoEmailReplyRecord = {
      id: `demo-reply-${Date.now()}`,
      targetKind: target.kind,
      targetId: target.id,
      clientEmail: target.clientEmail ?? null,
      decision,
      language,
      subject: built.subject,
      body: built.body,
      mode,
      sentAt,
    };
    saveAdminDemoData(DEMO_ADMIN_EMAIL_REPLIES_KEY, [
      replyRecord,
      ...existingReplies,
    ]);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("mengistu:notifications-changed"));
    }
  }

  return {
    mode,
    emailTo: target.clientEmail ?? null,
    decision,
    language,
    built,
    statusUpdated,
    notificationCreated: notificationCreated ?? isDemoMode,
  };
}

export function loadRecordedEmailReplies(): DemoEmailReplyRecord[] {
  return loadAdminDemoData<DemoEmailReplyRecord[]>(
    DEMO_ADMIN_EMAIL_REPLIES_KEY,
    [],
  );
}
