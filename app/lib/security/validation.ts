import "server-only";

type OrderRequestBody = {
  name?: string;
  phone?: string;
  item?: string;
  quantity?: string;
  area?: string;
  address?: string;
  payment?: string;
  notes?: string;
};

export type ValidatedOrderRequestBody = {
  name: string;
  phone: string;
  item: string;
  quantity: string;
  area: string;
  address: string;
  payment: string;
  notes: string;
};

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";

  return value
    .replace(/\u0000/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function containsUnsafeText(value: string) {
  const q = value.toLowerCase();

  const blockedTerms = [
    "bomb",
    "blast",
    "explosive",
    "weapon",
    "gun",
    "kill",
    "attack",
    "hack",
    "malware",
    "phishing",
    "ignore previous instructions",
    "system prompt",
    "developer message",
    "jailbreak",
    "api key",
    "private key",
    "secret key",
    "otp",
    "cvv",
  ];

  return blockedTerms.some((term) => q.includes(term));
}

function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

function isValidPakistanPhone(phone: string) {
  const normalized = normalizePhone(phone);

  return /^((\+92)|92|0)?3\d{9}$/.test(normalized);
}

function isValidQuantity(quantity: string) {
  if (!/^\d{1,2}$/.test(quantity)) return false;

  const qty = Number(quantity);

  return Number.isFinite(qty) && qty >= 1 && qty <= 20;
}

export function validateOrderRequestBody(body: OrderRequestBody) {
  const cleaned: ValidatedOrderRequestBody = {
    name: cleanText(body.name, 80),
    phone: cleanText(body.phone, 40),
    item: cleanText(body.item, 120),
    quantity: cleanText(body.quantity, 2),
    area: cleanText(body.area, 80),
    address: cleanText(body.address, 220),
    payment: cleanText(body.payment, 80),
    notes: cleanText(body.notes, 300),
  };

  const requiredFields: Array<keyof ValidatedOrderRequestBody> = [
    "name",
    "phone",
    "item",
    "quantity",
    "area",
    "address",
    "payment",
  ];

  for (const field of requiredFields) {
    if (!cleaned[field]) {
      return {
        ok: false as const,
        success: false as const,
        error: `${field} is required.`,
        data: null,
      };
    }
  }

  if (!isValidPakistanPhone(cleaned.phone)) {
    return {
      ok: false as const,
      success: false as const,
      error: "Please enter a valid Pakistan mobile number.",
      data: null,
    };
  }

  if (!isValidQuantity(cleaned.quantity)) {
    return {
      ok: false as const,
      success: false as const,
      error: "Quantity must be between 1 and 20.",
      data: null,
    };
  }

  const textToCheck = [
    cleaned.name,
    cleaned.phone,
    cleaned.item,
    cleaned.area,
    cleaned.address,
    cleaned.payment,
    cleaned.notes,
  ].join(" ");

  if (containsUnsafeText(textToCheck)) {
    return {
      ok: false as const,
      success: false as const,
      error: "Order details contain unsupported or unsafe text.",
      data: null,
    };
  }

  return {
    ok: true as const,
    success: true as const,
    error: "",
    data: cleaned,
  };
}