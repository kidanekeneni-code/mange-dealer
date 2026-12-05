import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { getParam, isValidUuid } from "../utils/validation";
import {
  createNotification,
  notifyActiveAdmins,
} from "../services/notification.service";
import { recordAuditLog } from "../services/audit.service";
import {
  isMissingColumnError,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";
import {
  normalizeSupportedLanguage,
  type SupportedLanguage,
} from "../utils/wantedMatching";

type ChatMessageRow = {
  id: string;
  client_user_id: string;
  sender_user_id: string;
  sender_role: "client" | "admin";
  sender_name?: string | null;
  message: string;
  language?: string | null;
  is_read_by_admin?: boolean | null;
  created_at: string;
};

type ClientSummaryRow = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  preferred_language?: string | null;
};

function buildChatReplyNotificationCopy(
  replyMessage: string,
  language: SupportedLanguage,
  isNewThread: boolean,
): { title: string; message: string } {
  const snippet = replyMessage.trim().slice(0, 180);
  if (isNewThread) {
    if (language === "Afaan Oromo") {
      return {
        title: "Ergaa haaraa Mengistu irraa",
        message: `Mengistuun ergaa isiniif ergeera: "${snippet}"`,
      };
    }
    if (language === "አማርኛ") {
      return {
        title: "ከMengistu አዲስ መልዕክት",
        message: `Mengistu መልዕክት ልኮልዎታል፦ «${snippet}»`,
      };
    }
    return {
      title: "New message from Mengistu",
      message: `Mengistu sent you a message: "${snippet}"`,
    };
  }

  if (language === "Afaan Oromo") {
    return {
      title: "Deebii haaraa Mengistu irraa",
      message: `Mengistuun ergaa keessaniif deebiseera: "${snippet}"`,
    };
  }
  if (language === "አማርኛ") {
    return {
      title: "ከMengistu አዲስ መልስ",
      message: `Mengistu ለመልዕክትዎ መልስ ሰጥቷል፦ «${snippet}»`,
    };
  }
  return {
    title: "New reply from Mengistu",
    message: `Mengistu replied to your chat message: "${snippet}"`,
  };
}

/**
 * GET /api/chat/messages
 * Returns the authenticated user's own help/contact chat messages (oldest first).
 */
export const getClientChatMessages = asyncHandler(
  async (_req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("client_user_id", userId)
      .order("created_at", { ascending: true })
      .limit(200);

    if (error) {
      if (isMissingRelationError(error)) {
        res.status(200).json({
          success: true,
          message: "Chat messages retrieved successfully.",
          data: [],
          awaitingReply: false,
        });
        return;
      }
      logSupabaseError("chat.client.list", error);
      throw new ApiError(500, "Could not load chat messages.");
    }

    const messages = (data ?? []) as ChatMessageRow[];
    const awaitingReply =
      messages.length > 0 &&
      messages[messages.length - 1]?.sender_role === "client";

    res.status(200).json({
      success: true,
      message: "Chat messages retrieved successfully.",
      data: messages,
      awaitingReply,
    });
  },
);

/**
 * POST /api/chat/messages
 * Authenticated client (or signed-in user) sends a help/contact message to the dealer.
 */
export const sendClientChatMessage = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const rawMessage = req.body?.message;
    if (typeof rawMessage !== "string" || !rawMessage.trim()) {
      throw new ApiError(400, "Message is required.");
    }

    const cleanMessage = rawMessage.trim();
    if (cleanMessage.length > 2000) {
      throw new ApiError(400, "Message must be 2000 characters or fewer.");
    }

    const cleanLanguage = normalizeSupportedLanguage(req.body?.language);

    const { data: user, error: userError } = await supabase
      .from("app_users")
      .select("id, full_name, is_active")
      .eq("id", userId)
      .maybeSingle();

    if (userError || !user || !user.is_active) {
      throw new ApiError(401, "Account not found or inactive.");
    }

    // Best-effort sync of user's preferred language
    const { error: langErr } = await supabase
      .from("app_users")
      .update({ preferred_language: cleanLanguage })
      .eq("id", userId);
    if (langErr && !isMissingColumnError(langErr)) {
      logSupabaseError("chat.sync_user_language", langErr);
    }

    const { data: created, error: insertError } = await supabase
      .from("chat_messages")
      .insert({
        client_user_id: userId,
        sender_user_id: userId,
        sender_role: "client",
        sender_name: user.full_name,
        message: cleanMessage,
        language: cleanLanguage,
        is_read_by_admin: false,
      })
      .select("*")
      .single();

    if (insertError || !created) {
      if (isMissingRelationError(insertError)) {
        logSupabaseError("chat.send.missing_table", insertError);
        throw new ApiError(503, "Chat storage is temporarily unavailable.");
      }
      logSupabaseError("chat.send", insertError);
      throw new ApiError(500, "Could not send your message.");
    }

    await notifyActiveAdmins({
      type: "chat_message",
      priority: "high",
      title: `New chat message from ${user.full_name}`,
      message: cleanMessage.slice(0, 200),
      actionHref: "/admin#chat-messages",
    });

    await recordAuditLog({
      actorId: userId,
      action: "chat_message.sent",
      entityType: "chat_message",
      entityId: String(created.id),
      details: {
        clientUserId: userId,
        language: cleanLanguage,
      },
      req,
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      data: created,
    });
  },
);

/**
 * GET /api/chat/admin/conversations
 * Admin only: returns all client chat conversations grouped by client, newest first.
 */
export const getAdminChatConversations = asyncHandler(
  async (_req: Request, res: Response) => {
    const { data: rawMessages, error } = await supabase
      .from("chat_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);

    if (error) {
      if (isMissingRelationError(error)) {
        res.status(200).json({
          success: true,
          message: "Chat conversations retrieved successfully.",
          data: [],
        });
        return;
      }
      logSupabaseError("chat.admin.conversations", error);
      throw new ApiError(500, "Could not load chat conversations.");
    }

    const rows = (rawMessages ?? []) as ChatMessageRow[];
    if (rows.length === 0) {
      res.status(200).json({
        success: true,
        message: "Chat conversations retrieved successfully.",
        data: [],
      });
      return;
    }

    const clientIds = Array.from(
      new Set(rows.map((row) => row.client_user_id).filter(Boolean)),
    );

    const clientMap = new Map<string, ClientSummaryRow>();
    if (clientIds.length > 0) {
      let { data: users, error: usersErr } = await supabase
        .from("app_users")
        .select("id, full_name, email, phone, preferred_language")
        .in("id", clientIds);

      if (usersErr && isMissingColumnError(usersErr)) {
        const fallbackUsers = await supabase
          .from("app_users")
          .select("id, full_name, email, phone")
          .in("id", clientIds);
        users = (fallbackUsers.data ?? []).map((u) => ({
          ...u,
          preferred_language: "English",
        }));
        usersErr = fallbackUsers.error;
      }

      if (usersErr) {
        logSupabaseError("chat.admin.lookup_clients", usersErr);
      } else {
        for (const u of (users ?? []) as ClientSummaryRow[]) {
          clientMap.set(u.id, u);
        }
      }
    }

    const grouped = new Map<string, ChatMessageRow[]>();
    // rows are newest-first; collect then sort chronological per thread
    for (const row of rows) {
      const list = grouped.get(row.client_user_id) ?? [];
      list.push(row);
      grouped.set(row.client_user_id, list);
    }

    const conversations = Array.from(grouped.entries()).map(
      ([clientUserId, threadRows]) => {
        const sortedAsc = [...threadRows].sort((a, b) =>
          a.created_at.localeCompare(b.created_at),
        );
        const latest = sortedAsc[sortedAsc.length - 1];
        const client = clientMap.get(clientUserId) ?? {
          id: clientUserId,
          full_name:
            sortedAsc.find((m) => m.sender_role === "client")?.sender_name ||
            "Client",
          email: "",
          phone: null,
          preferred_language: "English",
        };
        const unreadCount = sortedAsc.filter(
          (m) => m.sender_role === "client" && !m.is_read_by_admin,
        ).length;

        return {
          client_user_id: clientUserId,
          client,
          messages: sortedAsc,
          last_message_at: latest?.created_at ?? new Date().toISOString(),
          awaiting_reply: latest?.sender_role === "client",
          unread_count: unreadCount,
        };
      },
    );

    conversations.sort((a, b) =>
      b.last_message_at.localeCompare(a.last_message_at),
    );

    res.status(200).json({
      success: true,
      message: "Chat conversations retrieved successfully.",
      data: conversations,
    });
  },
);

/**
 * GET /api/chat/admin/clients & GET /api/admin/clients
 * Admin only: returns all registered client accounts (even if they have no requests, meetings, or chats yet).
 */
export const getAdminAllClients = asyncHandler(
  async (_req: Request, res: Response) => {
    let { data, error } = await supabase
      .from("app_users")
      .select(
        "id, full_name, email, phone, role, preferred_language, is_active, created_at",
      )
      .eq("role", "client")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error && isMissingColumnError(error)) {
      const fallback = await supabase
        .from("app_users")
        .select("id, full_name, email, phone, role, is_active, created_at")
        .eq("role", "client")
        .order("created_at", { ascending: false })
        .limit(500);
      data = (fallback.data ?? []).map((u) => ({
        ...u,
        preferred_language: "English",
      }));
      error = fallback.error;
    }

    if (error) {
      logSupabaseError("chat.admin.list_clients", error);
      throw new ApiError(500, "Could not load client accounts.");
    }

    res.status(200).json({
      success: true,
      message: "Client accounts retrieved successfully.",
      data: (data ?? []).map((client) => ({
        id: client.id,
        full_name: client.full_name,
        email: client.email,
        phone: client.phone ?? null,
        role: client.role,
        preferred_language: normalizeSupportedLanguage(client.preferred_language),
        is_active: client.is_active !== false,
        created_at: client.created_at,
      })),
    });
  },
);

/**
 * GET /api/chat/admin/conversations/:clientId
 * Admin only: loads a specific client's summary + chronological chat thread (empty array if never messaged yet).
 */
export const getAdminClientChatThread = asyncHandler(
  async (req: Request, res: Response) => {
    const clientId = getParam(req.params.clientId);
    if (!isValidUuid(clientId)) {
      throw new ApiError(404, "Client not found.");
    }

    let { data: clientUser, error: clientError } = await supabase
      .from("app_users")
      .select("id, full_name, email, phone, preferred_language")
      .eq("id", clientId)
      .maybeSingle();

    if (clientError && isMissingColumnError(clientError)) {
      const fallback = await supabase
        .from("app_users")
        .select("id, full_name, email, phone")
        .eq("id", clientId)
        .maybeSingle();
      clientUser = fallback.data
        ? { ...fallback.data, preferred_language: "English" }
        : null;
      clientError = fallback.error;
    }

    if (clientError) {
      logSupabaseError("chat.admin.thread_client_lookup", clientError);
      throw new ApiError(500, "Could not load client details.");
    }

    if (!clientUser) {
      throw new ApiError(404, "Client account not found.");
    }

    const { data: rawMessages, error: msgError } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("client_user_id", clientId)
      .order("created_at", { ascending: true })
      .limit(200);

    if (msgError && !isMissingRelationError(msgError)) {
      logSupabaseError("chat.admin.thread_messages", msgError);
      throw new ApiError(500, "Could not load chat messages.");
    }

    const messages = (rawMessages ?? []) as ChatMessageRow[];

    if (messages.some((m) => m.sender_role === "client" && !m.is_read_by_admin)) {
      await supabase
        .from("chat_messages")
        .update({ is_read_by_admin: true })
        .eq("client_user_id", clientId)
        .eq("is_read_by_admin", false);
    }

    res.status(200).json({
      success: true,
      message: "Chat thread retrieved successfully.",
      data: {
        client: {
          id: clientUser.id,
          full_name: clientUser.full_name,
          email: clientUser.email,
          phone: clientUser.phone ?? null,
          preferred_language: normalizeSupportedLanguage(
            clientUser.preferred_language,
          ),
        },
        messages,
      },
    });
  },
);

/**
 * POST /api/chat/admin/conversations/:clientId/reply
 * Admin only: replies to a specific client's help/contact chat thread.
 */
export const replyToClientChat = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    const clientId = getParam(req.params.clientId);
    if (!isValidUuid(clientId)) {
      throw new ApiError(404, "Client conversation not found.");
    }

    const rawMessage = req.body?.message;
    if (typeof rawMessage !== "string" || !rawMessage.trim()) {
      throw new ApiError(400, "Reply message is required.");
    }

    const cleanMessage = rawMessage.trim();
    if (cleanMessage.length > 2000) {
      throw new ApiError(400, "Message must be 2000 characters or fewer.");
    }

    let { data: clientUser, error: clientError } = await supabase
      .from("app_users")
      .select("id, full_name, preferred_language")
      .eq("id", clientId)
      .maybeSingle();

    if (clientError && isMissingColumnError(clientError)) {
      const fallback = await supabase
        .from("app_users")
        .select("id, full_name")
        .eq("id", clientId)
        .maybeSingle();
      clientUser = fallback.data
        ? { ...fallback.data, preferred_language: "English" }
        : null;
      clientError = fallback.error;
    }

    if (clientError) {
      logSupabaseError("chat.admin.reply_client_lookup", clientError);
      throw new ApiError(500, "Could not look up the client account.");
    }

    if (!clientUser) {
      throw new ApiError(404, "Client account not found.");
    }

    const { data: adminUser } = await supabase
      .from("app_users")
      .select("id, full_name")
      .eq("id", adminId)
      .maybeSingle();

    const clientLanguage = normalizeSupportedLanguage(
      clientUser.preferred_language,
    );

    const { count: priorCount } = await supabase
      .from("chat_messages")
      .select("id", { count: "exact", head: true })
      .eq("client_user_id", clientId);
    const isNewThread = (priorCount ?? 0) === 0;

    const { data: created, error: insertError } = await supabase
      .from("chat_messages")
      .insert({
        client_user_id: clientId,
        sender_user_id: adminId,
        sender_role: "admin",
        sender_name: adminUser?.full_name || "Mengistu",
        message: cleanMessage,
        language: clientLanguage,
        is_read_by_admin: true,
      })
      .select("*")
      .single();

    if (insertError || !created) {
      if (isMissingRelationError(insertError)) {
        throw new ApiError(503, "Chat storage is temporarily unavailable.");
      }
      logSupabaseError("chat.admin.reply_insert", insertError);
      throw new ApiError(500, "Could not send your message.");
    }

    // Mark client messages in this thread as read by admin
    await supabase
      .from("chat_messages")
      .update({ is_read_by_admin: true })
      .eq("client_user_id", clientId)
      .eq("is_read_by_admin", false);

    // Notify client in their preferred language (best-effort)
    const copy = buildChatReplyNotificationCopy(
      cleanMessage,
      clientLanguage,
      isNewThread,
    );
    await createNotification({
      userId: clientId,
      type: "chat_reply",
      priority: "medium",
      title: copy.title,
      message: copy.message,
      actionHref: "/dashboard?openChat=1",
    });

    await recordAuditLog({
      actorId: adminId,
      action: isNewThread
        ? "chat_message.admin_started"
        : "chat_message.admin_replied",
      entityType: "chat_message",
      entityId: String(created.id),
      details: {
        clientUserId: clientId,
      },
      req,
    });

    res.status(201).json({
      success: true,
      message: isNewThread
        ? "Message sent successfully."
        : "Reply sent successfully.",
      data: created,
    });
  },
);
