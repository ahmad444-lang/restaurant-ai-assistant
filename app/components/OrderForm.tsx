"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type OrderDraft = {
  item?: string;
  selectedItem?: string;

  quantity?: string;

  area?: string;
  deliveryArea?: string;

  address?: string;
  addressHint?: string;

  payment?: string;
  paymentMethod?: string;

  name?: string;
  customerName?: string;

  phone?: string;
  phoneNumber?: string;

  notes?: string;
};

type FormState = {
  name: string;
  phone: string;
  item: string;
  quantity: string;
  area: string;
  address: string;
  payment: string;
  notes: string;
};

type OrderApiResponse = {
  success: boolean;
  message?: string;
  error?: string;
  order?: {
    id: string;
    name: string;
    phone: string;
    item: string;
    quantity: string;
    area: string;
    address: string;
    payment: string;
    notes: string;
    status: string;
    createdAt: string;
  };
};

const ORDER_DRAFT_KEY = "restoai_order_draft";

const initialFormState: FormState = {
  name: "",
  phone: "",
  item: "",
  quantity: "",
  area: "",
  address: "",
  payment: "",
  notes: "",
};

const menuItems = [
  "Duo Feast",
  "Burger Combo",
  "Family Feast",
  "Family Table",
  "Party Box",
  "Student Combo",
  "Classic Smash Burger",
  "Spicy Crispy Chicken Burger",
  "Malai Tikka Pizza",
  "Pepperoni Pizza",
  "Creamy Tikka Pizza",
  "Crispy Zinger Burger",
  "Double Cheese Burger",
  "Loaded Fries",
  "Garlic Bread",
  "Chicken Wings",
  "Alfredo Pasta",
  "Chocolate Lava Cake",
  "Chocolate Shake",
];

const deliveryAreas = ["Gulberg", "DHA", "Johar Town", "Model Town", "Other"];

const paymentMethods = ["Cash", "Debit/Credit Card", "Bank Transfer"];

function readDraftFromStorage() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(ORDER_DRAFT_KEY);

    if (!raw) return null;

    const parsed = JSON.parse(raw) as OrderDraft;

    if (!parsed || typeof parsed !== "object") return null;

    return parsed;
  } catch {
    return null;
  }
}

function cleanValue(value?: string) {
  return value?.trim() || "";
}

function isSafeDraftText(value?: string) {
  if (!value?.trim()) return false;

  const q = value.toLowerCase();

  const blocked = [
    "bomb",
    "blast",
    "explosive",
    "kill",
    "attack",
    "hack",
    "malware",
    "ignore previous instructions",
    "system prompt",
    "developer message",
    "jailbreak",
    "i don't know about that",
    "please ask relevant questions",
  ];

  return !blocked.some((term) => q.includes(term));
}

function normalizePhone(phone?: string) {
  return cleanValue(phone).replace(/[^\d+]/g, "");
}

function normalizeItemName(item?: string) {
  const cleaned = cleanValue(item);

  if (!cleaned) return "";

  const found = menuItems.find(
    (menuItem) => menuItem.toLowerCase() === cleaned.toLowerCase(),
  );

  return found || cleaned;
}

function normalizeArea(area?: string) {
  const cleaned = cleanValue(area);

  if (!cleaned) return "";

  const found = deliveryAreas.find(
    (deliveryArea) => deliveryArea.toLowerCase() === cleaned.toLowerCase(),
  );

  return found || cleaned;
}

function normalizePayment(payment?: string) {
  const cleaned = cleanValue(payment);

  if (!cleaned) return "";

  const lower = cleaned.toLowerCase();

  if (lower === "card" || lower.includes("credit") || lower.includes("debit")) {
    return "Debit/Credit Card";
  }

  if (lower === "cash" || lower.includes("cod")) {
    return "Cash";
  }

  if (lower.includes("bank") || lower.includes("transfer")) {
    return "Bank Transfer";
  }

  const found = paymentMethods.find(
    (method) => method.toLowerCase() === cleaned.toLowerCase(),
  );

  return found || cleaned;
}

function normalizeDraft(draft: OrderDraft) {
  return {
    name: draft.name || draft.customerName || "",
    phone: draft.phone || draft.phoneNumber || "",
    item: draft.item || draft.selectedItem || "",
    quantity: draft.quantity || "",
    area: draft.area || draft.deliveryArea || "",
    address: draft.address || draft.addressHint || "",
    payment: draft.payment || draft.paymentMethod || "",
    notes: draft.notes || "",
  };
}

function applyDraftToForm(current: FormState, draft: OrderDraft): FormState {
  const normalized = normalizeDraft(draft);

  const nextName = isSafeDraftText(normalized.name)
    ? cleanValue(normalized.name)
    : "";

  const nextPhone = normalizePhone(normalized.phone);

  const nextItem = isSafeDraftText(normalized.item)
    ? normalizeItemName(normalized.item)
    : "";

  const nextQuantity = /^\d{1,2}$/.test(cleanValue(normalized.quantity))
    ? cleanValue(normalized.quantity)
    : "";

  const nextArea = isSafeDraftText(normalized.area)
    ? normalizeArea(normalized.area)
    : "";

  const nextAddress = isSafeDraftText(normalized.address)
    ? cleanValue(normalized.address)
    : "";

  const nextPayment = isSafeDraftText(normalized.payment)
    ? normalizePayment(normalized.payment)
    : "";

  const nextNotes = isSafeDraftText(normalized.notes)
    ? cleanValue(normalized.notes)
    : "";

  return {
    ...current,

    name: nextName || current.name,
    phone: nextPhone || current.phone,
    item: nextItem || current.item,
    quantity: nextQuantity || current.quantity,
    area: nextArea || current.area,
    address: nextAddress || current.address,
    payment: nextPayment || current.payment,
    notes: nextNotes || current.notes,
  };
}

function validatePhone(phone: string) {
  const normalized = phone.replace(/[\s-]/g, "");

  return /^((\+92)|92|0)?3\d{9}$/.test(normalized);
}

function validateForm(form: FormState) {
  if (!form.name.trim()) return "Customer name is required.";
  if (!form.phone.trim()) return "Phone number is required.";
  if (!validatePhone(form.phone)) {
    return "Please enter a valid Pakistan mobile number, e.g. 03xx xxxxxxx.";
  }
  if (!form.item.trim()) return "Please select item / deal.";
  if (!form.quantity.trim()) return "Quantity is required.";

  const qty = Number(form.quantity);

  if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
    return "Quantity must be between 1 and 20.";
  }

  if (!form.area.trim()) return "Delivery area is required.";
  if (!form.address.trim()) return "Complete address is required.";
  if (!form.payment.trim()) return "Payment method is required.";

  return "";
}

export default function OrderForm() {
  const [form, setForm] = useState<FormState>(initialFormState);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error" | "loading";
    message: string;
  }>({
    type: "idle",
    message: "",
  });

  useEffect(() => {
    const draft = readDraftFromStorage();

    if (draft) {
      setForm((current) => applyDraftToForm(current, draft));
    }

    function handleDraft(event: Event) {
      const customEvent = event as CustomEvent<OrderDraft>;
      const draftDetail = customEvent.detail;

      if (!draftDetail) return;

      setForm((current) => applyDraftToForm(current, draftDetail));

      setStatus({
        type: "idle",
        message: "AI se order details form mein fill ho gayi hain.",
      });
    }

    function handleDraftReset() {
      setForm(initialFormState);
      setStatus({
        type: "idle",
        message: "",
      });
    }

    window.addEventListener("restoai:order-draft", handleDraft);
    window.addEventListener("restoai:set-order-item", handleDraft);
    window.addEventListener("restoai:order-draft-reset", handleDraftReset);

    return () => {
      window.removeEventListener("restoai:order-draft", handleDraft);
      window.removeEventListener("restoai:set-order-item", handleDraft);
      window.removeEventListener(
        "restoai:order-draft-reset",
        handleDraftReset,
      );
    };
  }, []);

  const completion = useMemo(() => {
    const required = [
      form.name,
      form.phone,
      form.item,
      form.quantity,
      form.area,
      form.address,
      form.payment,
    ];

    const filled = required.filter((value) => value.trim()).length;

    return Math.round((filled / required.length) * 100);
  }, [form]);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(initialFormState);
    setStatus({
      type: "idle",
      message: "",
    });

    try {
      window.localStorage.removeItem(ORDER_DRAFT_KEY);

      window.dispatchEvent(new CustomEvent("restoai:order-draft-reset"));
    } catch {
      // ignore
    }
  }

  async function submitOrder(event: FormEvent) {
    event.preventDefault();

    const validationError = validateForm(form);

    if (validationError) {
      setStatus({
        type: "error",
        message: validationError,
      });
      return;
    }

    setStatus({
      type: "loading",
      message: "Order request submit ho rahi hai...",
    });

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          item: form.item,
          quantity: form.quantity,
          area: form.area,
          address: form.address,
          payment: form.payment,
          notes: form.notes,
        }),
      });

      const data = (await response.json()) as OrderApiResponse;

      if (!response.ok || !data.success) {
        setStatus({
          type: "error",
          message:
            data.error ||
            "Order submit nahi ho saka. Please details check karke dobara try karein.",
        });
        return;
      }

      setStatus({
        type: "success",
        message:
          "Order request successfully submit ho gayi. Branch aap se confirmation ke liye contact kar sakti hai.",
      });

      try {
        window.localStorage.removeItem(ORDER_DRAFT_KEY);
      } catch {
        // ignore
      }
    } catch (error) {
      console.error("Order submit error:", error);

      setStatus({
        type: "error",
        message:
          "Connection issue aa gaya. Please thori dair baad dobara submit karein.",
      });
    }
  }

  return (
    <section id="order" className="bg-[#f7f7f8] px-6 py-16">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-[2rem] bg-zinc-950 p-8 text-white shadow-xl">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-400">
            Order now
          </p>

          <h2 className="mt-3 text-4xl font-black">
            Place your food request
          </h2>

          <p className="mt-5 leading-7 text-zinc-300">
            AI assistant se item select karne ke baad details yahan auto-fill
            ho sakti hain. Final request submit karne ke liye name, phone aur
            address complete karein.
          </p>

          <div className="mt-8 rounded-2xl bg-white/10 p-5">
            <div className="flex items-center justify-between">
              <p className="font-black">Form completion</p>
              <p className="font-black text-orange-300">{completion}%</p>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-orange-500 transition-all"
                style={{
                  width: `${completion}%`,
                }}
              />
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-orange-500/15 p-5">
            <p className="font-black text-orange-300">Important</p>
            <p className="mt-2 text-sm leading-6 text-zinc-300">
              Card number, OTP, PIN ya sensitive payment details chat/form mein
              share na karein. Card payment branch/rider process se confirm
              hoga.
            </p>
          </div>
        </div>

        <form
          onSubmit={submitOrder}
          className="rounded-[2rem] border bg-white p-6 shadow-sm md:p-8"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-black text-zinc-700">
                Customer name
              </span>
              <input
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Your name"
                className="mt-2 w-full rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                maxLength={80}
              />
            </label>

            <label className="block">
              <span className="text-sm font-black text-zinc-700">
                Phone number
              </span>
              <input
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="03xx xxxxxxx"
                className="mt-2 w-full rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                maxLength={30}
              />
            </label>

            <label className="block">
              <span className="text-sm font-black text-zinc-700">
                Item / deal
              </span>
              <select
                value={form.item}
                onChange={(event) => updateField("item", event.target.value)}
                className="mt-2 w-full rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
              >
                <option value="">Select item</option>
                {menuItems.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-black text-zinc-700">
                Quantity
              </span>
              <input
                value={form.quantity}
                onChange={(event) =>
                  updateField("quantity", event.target.value.replace(/\D/g, ""))
                }
                placeholder="1"
                className="mt-2 w-full rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                maxLength={2}
              />
            </label>

            <label className="block">
              <span className="text-sm font-black text-zinc-700">
                Delivery area
              </span>
              <select
                value={form.area}
                onChange={(event) => updateField("area", event.target.value)}
                className="mt-2 w-full rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
              >
                <option value="">Select area</option>
                {deliveryAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-black text-zinc-700">
                Payment method
              </span>
              <select
                value={form.payment}
                onChange={(event) => updateField("payment", event.target.value)}
                className="mt-2 w-full rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
              >
                <option value="">Select payment</option>
                {paymentMethods.map((payment) => (
                  <option key={payment} value={payment}>
                    {payment}
                  </option>
                ))}
              </select>
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm font-black text-zinc-700">
                Complete address
              </span>
              <textarea
                value={form.address}
                onChange={(event) => updateField("address", event.target.value)}
                placeholder="House/flat, street/block, nearby landmark..."
                rows={3}
                className="mt-2 w-full resize-none rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                maxLength={220}
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm font-black text-zinc-700">
                Notes optional
              </span>
              <textarea
                value={form.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                placeholder="Less spicy, extra sauce, delivery note..."
                rows={2}
                className="mt-2 w-full resize-none rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                maxLength={300}
              />
            </label>
          </div>

          {status.message && (
            <div
              className={`mt-6 rounded-2xl p-4 text-sm font-bold leading-6 ${
                status.type === "success"
                  ? "bg-green-50 text-green-700"
                  : status.type === "error"
                    ? "bg-red-50 text-red-700"
                    : status.type === "loading"
                      ? "bg-orange-50 text-orange-700"
                      : "bg-zinc-50 text-zinc-600"
              }`}
            >
              {status.message}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={status.type === "loading"}
              className="rounded-full bg-orange-500 px-7 py-4 font-black text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status.type === "loading" ? "Submitting..." : "Submit Order"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border px-7 py-4 font-black transition hover:bg-zinc-100"
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}