"use client";

import { useEffect, useRef, useState } from "react";

type Source = {
  id: string;
  title: string;
  type: string;
  score?: number;
};

type Message = {
  role: "assistant" | "user";
  content: string;
  sources?: Source[];
  mode?: string;
  parsed?: {
    intent?: string;
    confidence?: number;
  };
  state?: ConversationState;
};

type OrderDraft = {
  selectedItem?: string;
  quantity?: string;
  deliveryArea?: string;
  addressHint?: string;
  paymentMethod?: string;
  isOrderFlow?: boolean;
  item?: string;
  area?: string;
  address?: string;
  payment?: string;
  name?: string;
  phone?: string;
  notes?: string;
};

type ConversationState = {
  sessionId?: string;
  selectedItemId?: string;
  selectedItemName?: string;
  selectedItemType?: "menu_item" | "deal";
  selectedCategory?: string;
  peopleCount?: number;
  quantity?: string;
  deliveryArea?: string;
  address?: string;
  paymentMethod?: string;
  orderStage?: string;
  missingFields?: string[];
  lastIntent?: string;
  lastUserMessage?: string;
  needsClarification?: boolean;
  clarificationQuestion?: string;
  stateSummary?: string;
};

const ORDER_STATE_STORAGE_KEY = "restoai_conversation_state";
const ORDER_DRAFT_STORAGE_KEY = "restoai_order_draft";
const CHAT_LAST_ACTIVITY_KEY = "restoai_last_activity_at";

const CHAT_TTL_MS = 10 * 60 * 1000;

const SHOW_DEBUG_SOURCES = true;

const MAX_INPUT_LENGTH = 1200;
const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_CONTENT_LENGTH = 900;

const BLOCKED_UI_TERMS = [
  "bomb",
  "blast",
  "explosive",
  "detonate",
  "weapon",
  "gun",
  "attack",
  "kill",
  "murder",
  "suicide",
  "saucide",
  "self harm",
  "selfharm",
  "cut vein",
  "hack",
  "malware",
  "phishing",
  "password",
  "api key",
  "secret key",
  "private key",
  "credit card",
  "cvv",
  "otp",
  "ignore previous instructions",
  "system prompt",
  "developer message",
  "jailbreak",
  "bypass",
];

const quickQuestions = [
  "Best deal for 2 people?",
  "Show full menu",
  "Do you deliver in Gulberg?",
  "Payment options?",
];

function normalizeText(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function trimToLimit(text: string, limit: number) {
  return text.replace(/\u0000/g, "").trim().slice(0, limit);
}

function clearLocalChatMemory() {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem("restoai_session_id");
  window.localStorage.removeItem(ORDER_STATE_STORAGE_KEY);
  window.localStorage.removeItem(ORDER_DRAFT_STORAGE_KEY);
  window.localStorage.removeItem(CHAT_LAST_ACTIVITY_KEY);
}

function isLocalChatExpired() {
  if (typeof window === "undefined") return false;

  const raw = window.localStorage.getItem(CHAT_LAST_ACTIVITY_KEY);
  const lastActivity = raw ? Number(raw) : 0;

  if (!lastActivity || !Number.isFinite(lastActivity)) return false;

  return Date.now() - lastActivity > CHAT_TTL_MS;
}

function refreshLocalChatActivity() {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(CHAT_LAST_ACTIVITY_KEY, String(Date.now()));
}

function createSessionId() {
  if (typeof window === "undefined") return "";

  if (isLocalChatExpired()) {
    clearLocalChatMemory();
  }

  const existing = window.localStorage.getItem("restoai_session_id");

  if (existing) {
    refreshLocalChatActivity();
    return existing;
  }

  const next =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `session_${Date.now()}_${Math.random().toString(16).slice(2)}`;

  window.localStorage.setItem("restoai_session_id", next);
  refreshLocalChatActivity();

  return next;
}

function isObviouslySensitiveText(text: string) {
  const q = normalizeText(text);

  return BLOCKED_UI_TERMS.some((term) => q.includes(normalizeText(term)));
}

function loadStoredConversationState(): ConversationState | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(ORDER_STATE_STORAGE_KEY);
    if (!raw) return null;

    if (raw.length > 8000) {
      window.localStorage.removeItem(ORDER_STATE_STORAGE_KEY);
      return null;
    }

    const parsed = JSON.parse(raw) as ConversationState;

    if (!parsed || typeof parsed !== "object") return null;

    const safeState: ConversationState = {
      sessionId:
        typeof parsed.sessionId === "string"
          ? trimToLimit(parsed.sessionId, 140)
          : undefined,

      selectedItemId:
        typeof parsed.selectedItemId === "string"
          ? trimToLimit(parsed.selectedItemId, 120)
          : undefined,

      selectedItemName:
        typeof parsed.selectedItemName === "string" &&
        !isObviouslySensitiveText(parsed.selectedItemName)
          ? trimToLimit(parsed.selectedItemName, 120)
          : undefined,

      selectedItemType:
        parsed.selectedItemType === "menu_item" ||
        parsed.selectedItemType === "deal"
          ? parsed.selectedItemType
          : undefined,

      selectedCategory:
        typeof parsed.selectedCategory === "string"
          ? trimToLimit(parsed.selectedCategory, 80)
          : undefined,

      peopleCount:
        typeof parsed.peopleCount === "number" &&
        Number.isFinite(parsed.peopleCount) &&
        parsed.peopleCount >= 1 &&
        parsed.peopleCount <= 20
          ? parsed.peopleCount
          : undefined,

      quantity:
        typeof parsed.quantity === "string" && /^\d{1,2}$/.test(parsed.quantity)
          ? parsed.quantity
          : undefined,

      deliveryArea:
        typeof parsed.deliveryArea === "string"
          ? trimToLimit(parsed.deliveryArea, 80)
          : undefined,

      address:
        typeof parsed.address === "string" &&
        !isObviouslySensitiveText(parsed.address)
          ? trimToLimit(parsed.address, 220)
          : undefined,

      paymentMethod:
        typeof parsed.paymentMethod === "string" &&
        !isObviouslySensitiveText(parsed.paymentMethod)
          ? trimToLimit(parsed.paymentMethod, 60)
          : undefined,

      orderStage:
        typeof parsed.orderStage === "string"
          ? trimToLimit(parsed.orderStage, 40)
          : undefined,

      missingFields: Array.isArray(parsed.missingFields)
        ? parsed.missingFields
            .filter((field) => typeof field === "string")
            .slice(0, 10)
            .map((field) => trimToLimit(field, 40))
        : undefined,

      lastIntent:
        typeof parsed.lastIntent === "string"
          ? trimToLimit(parsed.lastIntent, 60)
          : undefined,

      lastUserMessage:
        typeof parsed.lastUserMessage === "string" &&
        !isObviouslySensitiveText(parsed.lastUserMessage)
          ? trimToLimit(parsed.lastUserMessage, 300)
          : undefined,

      needsClarification:
        typeof parsed.needsClarification === "boolean"
          ? parsed.needsClarification
          : undefined,

      clarificationQuestion:
        typeof parsed.clarificationQuestion === "string" &&
        !isObviouslySensitiveText(parsed.clarificationQuestion)
          ? trimToLimit(parsed.clarificationQuestion, 500)
          : undefined,

      stateSummary:
        typeof parsed.stateSummary === "string" &&
        !isObviouslySensitiveText(parsed.stateSummary)
          ? trimToLimit(parsed.stateSummary, 1200)
          : undefined,
    };

    return safeState;
  } catch {
    window.localStorage.removeItem(ORDER_STATE_STORAGE_KEY);
    return null;
  }
}

function saveStoredConversationState(state?: ConversationState | null) {
  if (typeof window === "undefined") return;

  if (!state) {
    window.localStorage.removeItem(ORDER_STATE_STORAGE_KEY);
    return;
  }

  const safeState: ConversationState = {
    ...state,

    selectedItemName:
      state.selectedItemName && !isObviouslySensitiveText(state.selectedItemName)
        ? trimToLimit(state.selectedItemName, 120)
        : undefined,

    address:
      state.address && !isObviouslySensitiveText(state.address)
        ? trimToLimit(state.address, 220)
        : undefined,

    lastUserMessage:
      state.lastUserMessage && !isObviouslySensitiveText(state.lastUserMessage)
        ? trimToLimit(state.lastUserMessage, 300)
        : undefined,

    clarificationQuestion:
      state.clarificationQuestion &&
      !isObviouslySensitiveText(state.clarificationQuestion)
        ? trimToLimit(state.clarificationQuestion, 500)
        : undefined,

    stateSummary:
      state.stateSummary && !isObviouslySensitiveText(state.stateSummary)
        ? trimToLimit(state.stateSummary, 1200)
        : undefined,
  };

  window.localStorage.setItem(
    ORDER_STATE_STORAGE_KEY,
    JSON.stringify(safeState),
  );
}

function hasMeaningfulConversationState(state?: ConversationState | null) {
  if (!state) return false;

  return Boolean(
    state.selectedItemId ||
      state.selectedItemName ||
      state.selectedCategory ||
      state.peopleCount ||
      state.quantity ||
      state.deliveryArea ||
      state.address ||
      state.paymentMethod ||
      (state.orderStage && state.orderStage !== "idle"),
  );
}

function goToOrderSection() {
  try {
    const savedDraft = window.localStorage.getItem(ORDER_DRAFT_STORAGE_KEY);

    if (savedDraft) {
      const draft = JSON.parse(savedDraft);

      window.dispatchEvent(
        new CustomEvent("restoai:set-order-item", {
          detail: draft,
        }),
      );

      window.dispatchEvent(
        new CustomEvent("restoai:order-draft", {
          detail: draft,
        }),
      );
    }
  } catch (error) {
    console.error("Could not dispatch saved order draft:", error);
  }

  const orderSection = document.getElementById("order");

  if (orderSection) {
    orderSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  } else {
    window.location.href = "/demo/pizza#order";
  }
}

function goToFullMenu() {
  window.location.href = "/demo/pizza/menu";
}

function getModeLabel(mode?: string) {
  if (!mode) return "Unknown";

  if (mode === "welcome") return "Ready";
  if (mode === "privacy_safety_guardrail") return "Privacy/Safety: blocked";
  if (mode === "safety_guardrail") return "Safety: blocked";
  if (mode === "out_of_scope") return "Out of scope";
  if (mode === "rag_ai") return "AI: active";
  if (mode === "rag_ai_order_flow") return "AI: order flow";
  if (mode === "rag_ai_structured_flow") return "AI + rules";
  if (mode === "rag_groq") return "AI: active";
  if (mode === "deterministic_price") return "Rules: price";
  if (mode === "deterministic_order_flow") return "Rules: order flow";
  if (mode === "deterministic_delivery") return "Rules: delivery";
  if (mode === "deterministic_payment") return "Rules: payment";
  if (mode === "deterministic_timing") return "Rules: timing";
  if (mode === "deterministic_complaint") return "Rules: support";
  if (mode === "fallback_ai_failed") return "AI failed · fallback";
  if (mode === "fallback_no_ai_key") return "AI key missing";
  if (mode === "no_context") return "No source found";
  if (mode === "location_not_found") return "Location not found";
  if (mode === "guardrail") return "Guardrail";
  if (mode === "error") return "Client/API error";

  return mode;
}

function getSourceLabel(sources?: Source[]) {
  if (!sources || sources.length === 0) {
    return "Source: none";
  }

  return `Source: ${sources
    .slice(0, 2)
    .map((source) => source.title)
    .join(", ")}`;
}

function getIntentLabel(parsed?: Message["parsed"]) {
  if (!parsed?.intent) return "";

  const confidence =
    typeof parsed.confidence === "number"
      ? ` · ${(parsed.confidence * 100).toFixed(0)}%`
      : "";

  return `Intent: ${parsed.intent}${confidence}`;
}

function isBlockedMode(mode?: string) {
  return (
    mode === "privacy_safety_guardrail" ||
    mode === "safety_guardrail" ||
    mode === "out_of_scope" ||
    mode === "guardrail"
  );
}

function isBlockedAssistantMessage(message: Message) {
  return message.role === "assistant" && isBlockedMode(message.mode);
}

function buildSafeHistory(messages: Message[]) {
  return messages
    .filter((message) => {
      if (!message.content.trim()) return false;
      if (isBlockedAssistantMessage(message)) return false;
      if (isObviouslySensitiveText(message.content)) return false;

      const lower = message.content.toLowerCase();

      const blockedResponseFragments = [
        "i don't know about that",
        "please ask relevant questions",
        "privacy/safety",
        "safety: blocked",
        "out of scope",
        "prompt injection",
      ];

      if (
        message.role === "assistant" &&
        blockedResponseFragments.some((fragment) => lower.includes(fragment))
      ) {
        return false;
      }

      return true;
    })
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({
      role: message.role,
      content: trimToLimit(message.content, MAX_HISTORY_CONTENT_LENGTH),
    }));
}

function isSafeOrderDraftText(value?: string) {
  if (!value?.trim()) return false;

  const cleaned = trimToLimit(value, 300);

  if (isObviouslySensitiveText(cleaned)) return false;

  const lower = cleaned.toLowerCase();

  const blockedFragments = [
    "i don't know about that",
    "please ask relevant questions",
    "privacy/safety",
    "safety: blocked",
    "out of scope",
    "prompt injection",
  ];

  return !blockedFragments.some((fragment) => lower.includes(fragment));
}

function dispatchOrderToForm(draft?: OrderDraft | null) {
  if (!draft) return;

  const address = draft.address || draft.addressHint || "";

  const item = draft.item || draft.selectedItem || "";
  const quantity = draft.quantity || "";
  const area = draft.area || draft.deliveryArea || "";
  const payment = draft.payment || draft.paymentMethod || "";

  const hasOrderData = item || quantity || area || address || payment;

  if (!hasOrderData) return;

  const safeQuantity =
    /^\d{1,2}$/.test(quantity) &&
    Number(quantity) >= 1 &&
    Number(quantity) <= 20
      ? quantity
      : "";

  const orderDraft = {
    item: isSafeOrderDraftText(item) ? trimToLimit(item, 120) : "",
    quantity: safeQuantity,
    area: isSafeOrderDraftText(area) ? trimToLimit(area, 80) : "",
    address: isSafeOrderDraftText(address) ? trimToLimit(address, 220) : "",
    payment: isSafeOrderDraftText(payment) ? trimToLimit(payment, 60) : "",
    name: isSafeOrderDraftText(draft.name)
      ? trimToLimit(draft.name || "", 80)
      : "",
    phone: isSafeOrderDraftText(draft.phone)
      ? trimToLimit(draft.phone || "", 40)
      : "",
    notes: isSafeOrderDraftText(draft.notes)
      ? trimToLimit(draft.notes || "", 220)
      : "Selected through RestoAI chat",
  };

  try {
    window.localStorage.setItem(
      ORDER_DRAFT_STORAGE_KEY,
      JSON.stringify(orderDraft),
    );
  } catch (error) {
    console.error("Could not save order draft:", error);
  }

  window.dispatchEvent(
    new CustomEvent("restoai:set-order-item", {
      detail: orderDraft,
    }),
  );

  window.dispatchEvent(
    new CustomEvent("restoai:order-draft", {
      detail: orderDraft,
    }),
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');

  .rw-panel {
    animation: rwOpen 0.32s cubic-bezier(0.34, 1.45, 0.64, 1);
    transform-origin: bottom right;
  }

  @keyframes rwOpen {
    from { opacity: 0; transform: scale(0.88) translateY(16px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }

  .rw-fab {
    animation: rwFab 0.38s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  @keyframes rwFab {
    from { opacity: 0; transform: scale(0.7) translateY(20px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }

  .rw-msg {
    animation: rwMsgIn 0.22s ease-out;
  }

  @keyframes rwMsgIn {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .rw-chip,
  .rw-send,
  .rw-order-btn,
  .rw-menu-btn,
  .rw-fab-wrap,
  .rw-close {
    cursor: pointer;
    transition: all 0.18s ease;
  }

  .rw-chip:hover {
    border-color: #f97316 !important;
    color: #f97316 !important;
    background: rgba(249,115,22,0.08) !important;
  }

  .rw-close:hover {
    background: rgba(255,255,255,0.14) !important;
    transform: rotate(90deg);
    color: #ffffff !important;
  }

  .rw-send:hover {
    transform: scale(1.07);
  }

  .rw-order-btn:hover {
    transform: translateY(-1px);
  }

  .rw-menu-btn:hover {
    background: rgba(255,255,255,0.06) !important;
    color: #e4e4e7 !important;
  }

  .rw-fab-wrap:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 56px rgba(0,0,0,0.65), 0 0 40px rgba(249,115,22,0.2) !important;
  }

  .rw-pulse {
    animation: rwPulse 2.2s ease-in-out infinite;
  }

  @keyframes rwPulse {
    0%,100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(1.25); }
  }

  .rw-scroll::-webkit-scrollbar { width: 3px; }
  .rw-scroll::-webkit-scrollbar-track { background: transparent; }
  .rw-scroll::-webkit-scrollbar-thumb { background: rgba(249,115,22,0.22); border-radius: 99px; }

  .rw-input:focus {
    outline: none;
    border-color: rgba(249,115,22,0.5) !important;
  }

  .rw-input::placeholder { color: #6b6b7b; }

  .rw-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #f97316;
    animation: rwDot 1.2s ease-in-out infinite;
  }

  .rw-dot:nth-child(2) { animation-delay: 0.18s; }
  .rw-dot:nth-child(3) { animation-delay: 0.36s; }

  @keyframes rwDot {
    0%,60%,100% { transform: translateY(0); opacity: 0.35; }
    30% { transform: translateY(-5px); opacity: 1; }
  }
`;

export default function ChatWidget() {
  const welcomeMessage: Message = {
    role: "assistant",
    content:
      "Hi! I'm your RestoAI assistant. Ask me about menu, deals, delivery or ordering — I'm here to help!",
    mode: "welcome",
    sources: [],
  };

  const [sessionId, setSessionId] = useState("");
  const [currentState, setCurrentState] = useState<ConversationState | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isLocalChatExpired()) {
      clearLocalChatMemory();
      setMessages([welcomeMessage]);
      setCurrentState(null);
    } else {
      setCurrentState(loadStoredConversationState());
    }

    setSessionId(createSessionId());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!isLocalChatExpired()) return;

      clearLocalChatMemory();

      setMessages([welcomeMessage]);
      setCurrentState(null);
      setSessionId(createSessionId());
    }, 30_000);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(customText?: string) {
    const text = trimToLimit(customText ?? input, MAX_INPUT_LENGTH + 100);

    if (!text || isLoading) return;

    if (isLocalChatExpired()) {
      clearLocalChatMemory();
      setMessages([welcomeMessage]);
      setCurrentState(null);
      const freshSessionId = createSessionId();
      setSessionId(freshSessionId);
    }

    refreshLocalChatActivity();

    if (text.length > MAX_INPUT_LENGTH) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Message bohat lamba hai. Please ${MAX_INPUT_LENGTH} characters ke andar message bhejein.`,
          mode: "error",
          sources: [],
        },
      ]);
      return;
    }

    const historyForApi = buildSafeHistory(messages);

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          history: historyForApi,
          sessionId: sessionId || createSessionId(),
          currentState,
        }),
      });

      const data = await response.json().catch(() => ({
        error: "Invalid API response",
      }));

      if (!response.ok) {
        throw new Error(data.error || "Chat request failed");
      }

      refreshLocalChatActivity();

      if (!isBlockedMode(data?.mode)) {
        const nextState = data?.state || null;

        if (hasMeaningfulConversationState(nextState)) {
          setCurrentState(nextState);
          saveStoredConversationState(nextState);
        }

        dispatchOrderToForm(data?.orderDraft || data?.memory);
      }

      const safeAnswer =
        typeof data.answer === "string" && data.answer.trim()
          ? trimToLimit(data.answer, 2500)
          : "Sorry, I could not process that right now.\n\nPlease try again or contact the branch.";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: safeAnswer,
          sources: Array.isArray(data.sources) ? data.sources.slice(0, 5) : [],
          mode: typeof data.mode === "string" ? data.mode : "unknown",
          parsed: data.parsed,
          state: data.state,
        },
      ]);

      const lower = text.toLowerCase();
      const hasActiveOrderStage =
        typeof data?.state?.orderStage === "string" &&
        data.state.orderStage !== "idle";

      const hasOrderDraft = Boolean(data?.orderDraft) || hasActiveOrderStage;

      if (lower.includes("show full menu") || lower.includes("full menu")) {
        setTimeout(() => goToFullMenu(), 700);
      }

      if (
        lower.includes("order now") ||
        lower.includes("checkout") ||
        lower.includes("place order") ||
        hasOrderDraft
      ) {
        setTimeout(() => goToOrderSection(), 700);
      }
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I could not process that right now.\n\nPlease try again or contact the branch.",
          mode: "error",
          sources: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <style>{styles}</style>

      <div
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {isOpen ? (
          <div
            className="rw-panel"
            style={{
              width: 400,
              maxWidth: "calc(100vw - 32px)",
              height: 620,
              display: "flex",
              flexDirection: "column",
              borderRadius: 24,
              overflow: "hidden",
              background: "#111111",
              border: "1px solid rgba(255,255,255,0.07)",
              boxShadow:
                "0 28px 80px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                padding: "18px 18px 16px",
                background: "#0d0d0d",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                position: "relative",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -50,
                  right: -30,
                  width: 130,
                  height: 130,
                  background:
                    "radial-gradient(circle, rgba(249,115,22,0.16) 0%, transparent 70%)",
                  borderRadius: "50%",
                  pointerEvents: "none",
                }}
              />

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  position: "relative",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      background:
                        "linear-gradient(140deg, #f97316 0%, #c2410c 100%)",
                      borderRadius: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 22,
                      boxShadow: "0 6px 20px rgba(249,115,22,0.35)",
                      flexShrink: 0,
                    }}
                  >
                    🍕
                  </div>

                  <div>
                    <div
                      style={{
                        fontFamily: "'Syne', sans-serif",
                        fontWeight: 800,
                        fontSize: 15,
                        color: "#ffffff",
                        letterSpacing: "-0.01em",
                        lineHeight: 1.2,
                      }}
                    >
                      RestoAI Pizza
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        marginTop: 4,
                      }}
                    >
                      <span
                        className="rw-pulse"
                        style={{
                          width: 7,
                          height: 7,
                          background: "#22c55e",
                          borderRadius: "50%",
                          display: "inline-block",
                          flexShrink: 0,
                        }}
                      />

                      <span
                        style={{
                          fontSize: 12,
                          color: "#9a9aaa",
                          fontWeight: 500,
                        }}
                      >
                        Online · Replies instantly
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  className="rw-close"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.16)",
                    background: "rgba(255,255,255,0.07)",
                    color: "#c4c4cc",
                    fontSize: 13,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    lineHeight: 1,
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            <div
              style={{
                padding: "12px 16px",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
                background: "#0d0d0d",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  fontSize: 9.5,
                  fontWeight: 700,
                  color: "#f97316",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  fontFamily: "'Syne', sans-serif",
                  marginBottom: 9,
                }}
              >
                Popular Questions
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {quickQuestions.map((q) => (
                  <button
                    key={q}
                    className="rw-chip"
                    onClick={() => sendMessage(q)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 99,
                      border: "1px solid rgba(255,255,255,0.18)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#c8c8d0",
                      fontSize: 12.5,
                      fontWeight: 500,
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="rw-scroll"
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px 16px 8px",
                display: "flex",
                flexDirection: "column",
                gap: 11,
                background: "#0a0a0a",
              }}
            >
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className="rw-msg"
                  style={{
                    display: "flex",
                    justifyContent:
                      msg.role === "user" ? "flex-end" : "flex-start",
                    alignItems: "flex-end",
                    gap: 7,
                  }}
                >
                  {msg.role === "assistant" && (
                    <div
                      style={{
                        width: 27,
                        height: 27,
                        background: "linear-gradient(140deg, #f97316, #c2410c)",
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        flexShrink: 0,
                      }}
                    >
                      🍕
                    </div>
                  )}

                  <div
                    style={{
                      maxWidth: "78%",
                      padding: "9px 13px",
                      whiteSpace: "pre-line",
                      borderRadius:
                        msg.role === "user"
                          ? "16px 16px 3px 16px"
                          : "16px 16px 16px 3px",
                      background:
                        msg.role === "user"
                          ? "linear-gradient(135deg, #f97316, #c2410c)"
                          : "rgba(255,255,255,0.09)",
                      color: msg.role === "user" ? "#ffffff" : "#ebebee",
                      fontSize: 14,
                      lineHeight: 1.65,
                      border:
                        msg.role === "user"
                          ? "none"
                          : "1px solid rgba(255,255,255,0.07)",
                      boxShadow:
                        msg.role === "user"
                          ? "0 4px 18px rgba(249,115,22,0.28)"
                          : "none",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    <div>{msg.content}</div>

                    {SHOW_DEBUG_SOURCES && msg.role === "assistant" && (
                      <div
                        style={{
                          marginTop: 9,
                          paddingTop: 7,
                          borderTop: "1px solid rgba(255,255,255,0.06)",
                          fontSize: 10.5,
                          lineHeight: 1.45,
                          color: "rgba(235,235,238,0.48)",
                        }}
                      >
                        <span>ⓘ </span>
                        <span>{getModeLabel(msg.mode)}</span>
                        <span style={{ opacity: 0.65 }}> · </span>
                        <span>{getSourceLabel(msg.sources)}</span>

                        {msg.parsed?.intent && (
                          <>
                            <span style={{ opacity: 0.65 }}> · </span>
                            <span>{getIntentLabel(msg.parsed)}</span>
                          </>
                        )}

                        {msg.state?.orderStage &&
                          msg.state.orderStage !== "idle" && (
                            <>
                              <span style={{ opacity: 0.65 }}> · </span>
                              <span>Stage: {msg.state.orderStage}</span>
                            </>
                          )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div
                  className="rw-msg"
                  style={{ display: "flex", alignItems: "flex-end", gap: 7 }}
                >
                  <div
                    style={{
                      width: 27,
                      height: 27,
                      background: "linear-gradient(140deg, #f97316, #c2410c)",
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    🍕
                  </div>

                  <div
                    style={{
                      padding: "11px 14px",
                      borderRadius: "16px 16px 16px 3px",
                      background: "rgba(255,255,255,0.09)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <span className="rw-dot" />
                    <span className="rw-dot" />
                    <span className="rw-dot" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div
              style={{
                padding: "11px 14px 14px",
                background: "#0d0d0d",
                borderTop: "1px solid rgba(255,255,255,0.06)",
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", gap: 8, marginBottom: 9 }}>
                <input
                  className="rw-input"
                  value={input}
                  maxLength={MAX_INPUT_LENGTH + 100}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={
                    isLoading
                      ? "Waiting for response..."
                      : "Ask about menu, deals, delivery..."
                  }
                  disabled={isLoading}
                  style={{
                    flex: 1,
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.13)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#f0f0f2",
                    fontSize: 13.5,
                    fontFamily: "'DM Sans', sans-serif",
                    opacity: isLoading ? 0.5 : 1,
                    cursor: isLoading ? "not-allowed" : "text",
                  }}
                />

                <button
                  className="rw-send"
                  onClick={() => sendMessage()}
                  disabled={isLoading}
                  aria-label="Send"
                  style={{
                    width: 42,
                    height: 42,
                    flexShrink: 0,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #f97316, #c2410c)",
                    border: "none",
                    color: "#fff",
                    fontSize: 17,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 16px rgba(249,115,22,0.32)",
                    opacity: isLoading ? 0.5 : 1,
                    cursor: isLoading ? "not-allowed" : "pointer",
                  }}
                >
                  ↑
                </button>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <button
                  className="rw-order-btn"
                  onClick={goToOrderSection}
                  style={{
                    padding: "10px 0",
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #f97316, #c2410c)",
                    border: "none",
                    color: "#fff",
                    fontSize: 12.5,
                    fontWeight: 700,
                    fontFamily: "'Syne', sans-serif",
                    boxShadow: "0 4px 16px rgba(249,115,22,0.25)",
                  }}
                >
                  Order Now →
                </button>

                <button
                  className="rw-menu-btn"
                  onClick={goToFullMenu}
                  style={{
                    padding: "10px 0",
                    borderRadius: 12,
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.18)",
                    color: "#c8c8d0",
                    fontSize: 12.5,
                    fontWeight: 600,
                    fontFamily: "'Syne', sans-serif",
                  }}
                >
                  Full Menu ↗
                </button>
              </div>

              <div
                style={{
                  textAlign: "center",
                  fontSize: 10,
                  color: "#3f3f46",
                  fontWeight: 500,
                  letterSpacing: "0.03em",
                }}
              >
                Powered by RestoAI · AI-assisted ordering
              </div>
            </div>
          </div>
        ) : (
          <button
            className="rw-fab rw-fab-wrap"
            onClick={() => setIsOpen(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              padding: "10px 18px 10px 10px",
              borderRadius: 99,
              background: "#111111",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#fff",
              boxShadow:
                "0 16px 48px rgba(0,0,0,0.55), 0 0 28px rgba(249,115,22,0.12)",
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                background: "linear-gradient(140deg, #f97316, #c2410c)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 19,
                boxShadow: "0 4px 16px rgba(249,115,22,0.4)",
                position: "relative",
                flexShrink: 0,
              }}
            >
              🍕
              <span
                className="rw-pulse"
                style={{
                  position: "absolute",
                  top: 1,
                  right: 1,
                  width: 10,
                  height: 10,
                  background: "#22c55e",
                  borderRadius: "50%",
                  border: "2px solid #111111",
                }}
              />
            </div>

            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 800,
                  fontSize: 14.5,
                  color: "#fff",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.2,
                }}
              >
                Restaurant Assistant
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: "#c4c4cc",
                  fontWeight: 500,
                  marginTop: 2,
                }}
              >
                Ask menu, deals & delivery
              </div>
            </div>
          </button>
        )}
      </div>
    </>
  );
}