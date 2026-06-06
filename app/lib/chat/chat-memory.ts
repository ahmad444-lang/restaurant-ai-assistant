import "server-only";

import { supabaseAdmin } from "@/app/lib/supabase";

export type DbChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const CHAT_TTL_MINUTES = 10;
const MAX_CONTENT_LENGTH = 2500;

function expiresAtFromNow() {
  return new Date(Date.now() + CHAT_TTL_MINUTES * 60 * 1000).toISOString();
}

function cleanText(text: string) {
  return text.replace(/\u0000/g, "").trim().slice(0, MAX_CONTENT_LENGTH);
}

function isExpired(expiresAt?: string | null) {
  if (!expiresAt) return true;

  return new Date(expiresAt).getTime() <= Date.now();
}

export async function deleteExpiredChatSessions() {
  const { error } = await supabaseAdmin
    .from("chat_sessions")
    .delete()
    .lte("expires_at", new Date().toISOString());

  if (error) {
    console.error("Expired chat cleanup error:", error);
  }
}

export async function getOrCreateChatSession(clientSessionId: string) {
  const safeClientSessionId = cleanText(clientSessionId).slice(0, 160);

  if (!safeClientSessionId) {
    throw new Error("Missing client session id.");
  }

  await deleteExpiredChatSessions();

  const { data: existing, error: findError } = await supabaseAdmin
    .from("chat_sessions")
    .select("id, client_session_id, expires_at")
    .eq("client_session_id", safeClientSessionId)
    .maybeSingle();

  if (findError) {
    console.error("Find chat session error:", findError);
    throw new Error("Failed to load chat session.");
  }

  if (existing?.id && !isExpired(existing.expires_at)) {
    const nextExpiresAt = expiresAtFromNow();

    const { error: updateError } = await supabaseAdmin
      .from("chat_sessions")
      .update({
        updated_at: new Date().toISOString(),
        expires_at: nextExpiresAt,
      })
      .eq("id", existing.id);

    if (updateError) {
      console.error("Touch chat session error:", updateError);
    }

    return {
      id: existing.id as string,
      clientSessionId: existing.client_session_id as string,
    };
  }

  if (existing?.id && isExpired(existing.expires_at)) {
    await supabaseAdmin
      .from("chat_messages")
      .delete()
      .eq("session_id", existing.id);

    const nextExpiresAt = expiresAtFromNow();

    const { data: refreshed, error: refreshError } = await supabaseAdmin
      .from("chat_sessions")
      .update({
        updated_at: new Date().toISOString(),
        expires_at: nextExpiresAt,
      })
      .eq("id", existing.id)
      .select("id, client_session_id")
      .single();

    if (refreshError) {
      console.error("Refresh expired session error:", refreshError);
      throw new Error("Failed to refresh chat session.");
    }

    return {
      id: refreshed.id as string,
      clientSessionId: refreshed.client_session_id as string,
    };
  }

  const { data: created, error: createError } = await supabaseAdmin
    .from("chat_sessions")
    .insert({
      client_session_id: safeClientSessionId,
      expires_at: expiresAtFromNow(),
    })
    .select("id, client_session_id")
    .single();

  if (createError) {
    console.error("Create chat session error:", createError);
    throw new Error("Failed to create chat session.");
  }

  return {
    id: created.id as string,
    clientSessionId: created.client_session_id as string,
  };
}

export async function loadRecentChatHistory(sessionId: string, limit = 10) {
  const { data, error } = await supabaseAdmin
    .from("chat_messages")
    .select("role, content, created_at")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Load chat history error:", error);
    return [];
  }

  return (data || [])
    .reverse()
    .filter(
      (message) =>
        message.role === "user" || message.role === "assistant",
    )
    .map((message) => ({
      role: message.role as "user" | "assistant",
      content: cleanText(String(message.content || "")),
    }));
}

export async function saveChatMessage({
  sessionId,
  role,
  content,
  metadata = {},
}: {
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  metadata?: Record<string, unknown>;
}) {
  const safeContent = cleanText(content);

  if (!safeContent) return;

  const { error } = await supabaseAdmin.from("chat_messages").insert({
    session_id: sessionId,
    role,
    content: safeContent,
    metadata,
  });

  if (error) {
    console.error("Save chat message error:", error);
  }
}