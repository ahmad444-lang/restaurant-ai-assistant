import { NextResponse } from "next/server";

import { supabaseServer } from "@/app/lib/supabase-server";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  getClientIp,
} from "@/app/lib/security/rate-limit";
import { validateOrderRequestBody } from "@/app/lib/security/validation";

type OrderRow = {
  id: string;
  name: string;
  phone: string;
  item: string;
  quantity: string;
  area: string;
  address: string;
  payment: string;
  notes?: string;
  status: string;
  created_at: string;
};

function mapOrder(order: OrderRow) {
  return {
    id: order.id,
    name: order.name,
    phone: order.phone,
    item: order.item,
    quantity: order.quantity,
    area: order.area,
    address: order.address,
    payment: order.payment,
    notes: order.notes || "",
    status: order.status,
    createdAt: order.created_at,
  };
}

function getAdminPassword() {
  return process.env.ADMIN_DASHBOARD_PASSWORD || "";
}

function isAdminRequest(request: Request) {
  const password = getAdminPassword();

  if (!password) return true;

  const headerPassword = request.headers.get("x-admin-password") || "";

  return headerPassword === password;
}

export async function GET(request: Request) {
  try {
    const ip = getClientIp(request);

    const rate = checkRateLimit({
      key: `orders:get:${ip}`,
      limit: 30,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please wait a little.",
        },
        {
          status: 429,
          headers: buildRateLimitHeaders(rate),
        }
      );
    }

    if (!isAdminRequest(request)) {
      return NextResponse.json(
        {
          success: false,
          error: "Admin access required.",
        },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseServer
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Supabase orders fetch error:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch orders.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orders: (data || []).map(mapOrder),
    });
  } catch (error) {
    console.error("Orders GET API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong while loading orders.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);

    const rate = checkRateLimit({
      key: `orders:post:${ip}`,
      limit: 5,
      windowMs: 10 * 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many order attempts. Please wait a little.",
        },
        {
          status: 429,
          headers: buildRateLimitHeaders(rate),
        }
      );
    }

    const body = await request.json();
    const validation = validateOrderRequestBody(body);

    if (!validation.ok || !validation.data) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error || "Invalid order details.",
        },
        { status: 400 }
      );
    }

    const orderInput = validation.data;
    const twoMinutesAgo = new Date(Date.now() - 2 * 60_000).toISOString();

    const { data: duplicates, error: duplicateError } = await supabaseServer
      .from("orders")
      .select("id")
      .eq("phone", orderInput.phone)
      .eq("item", orderInput.item)
      .eq("address", orderInput.address)
      .gte("created_at", twoMinutesAgo)
      .limit(1);

    if (duplicateError) {
      console.error("Duplicate order check failed:", duplicateError);
    }

    if (duplicates && duplicates.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Duplicate order detected. Please wait before submitting the same order again.",
        },
        { status: 409 }
      );
    }

    const orderPayload = {
      name: orderInput.name,
      phone: orderInput.phone,
      item: orderInput.item,
      quantity: orderInput.quantity,
      area: orderInput.area,
      address: orderInput.address,
      payment: orderInput.payment,
      notes: orderInput.notes,
      status: "new",
    };

    const { data, error } = await supabaseServer
      .from("orders")
      .insert(orderPayload)
      .select()
      .single();

    if (error) {
      console.error("Supabase order insert error:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Failed to save order in database.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Order request captured successfully.",
      order: mapOrder(data),
    });
  } catch (error) {
    console.error("Order API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong while saving the order request.",
      },
      { status: 500 }
    );
  }
}