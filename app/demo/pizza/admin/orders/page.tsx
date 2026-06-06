"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";

import RestaurantSidebar from "@/app/components/RestaurantSidebar";

type OrderStatus = "new" | "confirmed" | "preparing" | "completed";
type StatusFilter = "all" | OrderStatus;

type OrderRecord = {
  id: string;
  name: string;
  phone: string;
  item: string;
  quantity: string;
  area: string;
  address: string;
  payment: string;
  notes: string;
  status: OrderStatus;
  createdAt: string;
};

type OrdersApiResponse = {
  success: boolean;
  error?: string;
  orders?: OrderRecord[];
};

const ADMIN_PASSWORD_KEY = "restoai_admin_password";

const demoOrders: OrderRecord[] = [
  {
    id: "DEMO-1024",
    name: "Ahmad",
    phone: "03214890044",
    item: "Burger Combo",
    quantity: "2",
    area: "Johar Town",
    address: "House 12, Street 5, near market",
    payment: "Cash",
    notes: "Less spicy",
    status: "new",
    createdAt: new Date().toISOString(),
  },
  {
    id: "DEMO-1023",
    name: "Sara",
    phone: "03001234567",
    item: "Duo Feast",
    quantity: "1",
    area: "Gulberg",
    address: "Main Boulevard, Gulberg",
    payment: "Debit/Credit Card",
    notes: "",
    status: "confirmed",
    createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: "DEMO-1022",
    name: "Ali",
    phone: "03111234567",
    item: "Family Table",
    quantity: "1",
    area: "DHA",
    address: "Phase 5, DHA Lahore",
    payment: "Bank Transfer",
    notes: "Extra ketchup",
    status: "preparing",
    createdAt: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
  },
];

function readStoredPassword() {
  if (typeof window === "undefined") return "";

  try {
    return window.localStorage.getItem(ADMIN_PASSWORD_KEY) || "";
  } catch {
    return "";
  }
}

function saveStoredPassword(password: string) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(ADMIN_PASSWORD_KEY, password);
  } catch {
    // ignore
  }
}

function clearStoredPassword() {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(ADMIN_PASSWORD_KEY);
  } catch {
    // ignore
  }
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  const diff = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.floor(diff / 60000));

  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;

  return date.toLocaleDateString();
}

function getPrice(item: string) {
  const prices: Record<string, number> = {
    "Duo Feast": 2450,
    "Burger Combo": 1650,
    "Family Table": 4950,
    "Party Box": 7950,
    "Malai Tikka Pizza": 1850,
    "Pepperoni Pizza": 2150,
    "Creamy Tikka Pizza": 1950,
    "Crispy Zinger Burger": 790,
    "Double Cheese Burger": 990,
    "Loaded Fries": 650,
    "Garlic Bread": 550,
    "Chicken Wings": 890,
    "Alfredo Pasta": 1250,
    "Chocolate Lava Cake": 690,
    "Chocolate Shake": 520,
  };

  return prices[item] || 0;
}

function estimateTotalNumber(order: OrderRecord) {
  const price = getPrice(order.item);
  const quantity = Number(order.quantity) || 1;

  return price * quantity;
}

function estimateTotal(order: OrderRecord) {
  const total = estimateTotalNumber(order);

  return total ? `Rs. ${total.toLocaleString()}` : "Confirm";
}

function statusStyle(status: OrderRecord["status"]) {
  if (status === "new") return "bg-orange-100 text-orange-700";
  if (status === "confirmed") return "bg-blue-100 text-blue-700";
  if (status === "preparing") return "bg-purple-100 text-purple-700";

  return "bg-green-100 text-green-700";
}

function exportOrdersAsCSV(orders: OrderRecord[]) {
  const headers = [
    "ID",
    "Name",
    "Phone",
    "Item",
    "Quantity",
    "Area",
    "Address",
    "Payment",
    "Status",
    "Notes",
    "Created At",
    "Estimated Total",
  ];

  const rows = orders.map((order) => [
    order.id,
    order.name,
    order.phone,
    order.item,
    order.quantity,
    order.area,
    order.address,
    order.payment,
    order.status,
    order.notes,
    order.createdAt,
    estimateTotal(order),
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `restoai-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}

export default function OrdersDashboardPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [apiNote, setApiNote] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [password, setPassword] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [authError, setAuthError] = useState("");

  async function loadOrders(adminPassword: string) {
    setIsLoading(true);
    setApiNote("");

    try {
      const response = await fetch("/api/orders", {
        cache: "no-store",
        headers: {
          "x-admin-password": adminPassword,
        },
      });

      const data = (await response.json()) as OrdersApiResponse;

      if (response.status === 401) {
        clearStoredPassword();
        setAuthorized(false);
        setAuthError("Invalid admin password.");
        setOrders([]);
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to load orders");
      }

      const realOrders = data.orders || [];

      if (realOrders.length > 0) {
        setOrders(realOrders);
        setApiNote("Showing real submitted orders from database.");
      } else {
        setOrders(demoOrders);
        setApiNote("No real orders yet. Showing demo orders.");
      }

      setAuthorized(true);
      setAuthError("");
      saveStoredPassword(adminPassword);
    } catch (error) {
      console.error("Orders fetch error:", error);
      setOrders(demoOrders);
      setApiNote("API not available. Showing demo orders.");
      setAuthorized(true);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const storedPassword = readStoredPassword();

    if (storedPassword) {
      setPassword(storedPassword);
      loadOrders(storedPassword);
    }
  }, []);

  function handleLogin(event: FormEvent) {
    event.preventDefault();

    if (!password.trim()) {
      setAuthError("Please enter admin password.");
      return;
    }

    loadOrders(password.trim());
  }

  function logout() {
    clearStoredPassword();
    setAuthorized(false);
    setPassword("");
    setOrders([]);
    setApiNote("");
  }

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;

    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pending = orders.filter((order) => order.status === "new").length;
    const preparing = orders.filter(
      (order) => order.status === "preparing"
    ).length;

    const revenue = orders.reduce((sum, order) => {
      return sum + estimateTotalNumber(order);
    }, 0);

    return [
      {
        label: "Orders",
        value: String(totalOrders),
        hint: "Current view",
      },
      {
        label: "Pending",
        value: String(pending),
        hint: "Needs confirmation",
      },
      {
        label: "Preparing",
        value: String(preparing),
        hint: "Kitchen queue",
      },
      {
        label: "Revenue",
        value: revenue ? `Rs. ${Math.round(revenue / 1000)}k` : "Rs. 0",
        hint: "Estimated total",
      },
    ];
  }, [orders]);

  if (!authorized) {
    return (
      <main className="min-h-screen bg-[#f7f7f8] text-zinc-950">
        <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <RestaurantSidebar />

              <Link href="/demo/pizza" className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-xl font-black text-white">
                  R
                </div>

                <div>
                  <p className="text-xl font-black">RestoAI Orders</p>
                  <p className="text-xs text-zinc-500">
                    Secure owner dashboard
                  </p>
                </div>
              </Link>
            </div>

            <Link
              href="/demo/pizza"
              className="rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white hover:bg-orange-600"
            >
              Back to Home
            </Link>
          </div>
        </header>

        <section className="mx-auto flex max-w-xl items-center px-6 py-20">
          <form
            onSubmit={handleLogin}
            className="w-full rounded-[2rem] border bg-white p-8 shadow-sm"
          >
            <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
              Admin access
            </p>

            <h1 className="mt-3 text-4xl font-black">Orders Dashboard</h1>

            <p className="mt-4 leading-7 text-zinc-600">
              Orders dekhne ke liye admin password enter karein. Password
              `.env.local` ke `ADMIN_DASHBOARD_PASSWORD` se match hona chahiye.
            </p>

            <label className="mt-8 block">
              <span className="text-sm font-black text-zinc-700">
                Admin password
              </span>

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter admin password"
                className="mt-2 w-full rounded-2xl border bg-zinc-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
              />
            </label>

            {authError && (
              <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-6 w-full rounded-full bg-orange-500 px-7 py-4 font-black text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Checking..." : "Open Dashboard"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f8] text-zinc-950">
      <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <RestaurantSidebar />

            <Link href="/demo/pizza" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-xl font-black text-white">
                R
              </div>

              <div>
                <p className="text-xl font-black">RestoAI Orders</p>
                <p className="text-xs text-zinc-500">
                  Restaurant owner dashboard
                </p>
              </div>
            </Link>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => loadOrders(password)}
              className="rounded-full border px-5 py-3 text-sm font-black hover:bg-zinc-100"
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </button>

            <button
              onClick={logout}
              className="rounded-full border px-5 py-3 text-sm font-black hover:bg-zinc-100"
            >
              Logout
            </button>

            <Link
              href="/demo/pizza"
              className="rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white hover:bg-orange-600"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="rounded-[2rem] bg-zinc-950 p-8 text-white shadow-xl">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-400">
            Live operations
          </p>

          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-4xl font-black md:text-5xl">
                Orders Dashboard
              </h1>

              <p className="mt-4 max-w-2xl leading-7 text-zinc-300">
                Track new order requests, customer details, delivery area,
                payment method and order status.
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 px-5 py-4 text-sm font-bold">
              {isLoading ? "Loading..." : apiNote}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[1.5rem] border bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-bold text-zinc-500">{stat.label}</p>
              <p className="mt-3 text-4xl font-black">{stat.value}</p>
              <p className="mt-2 text-sm text-orange-600">{stat.hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 overflow-hidden rounded-[2rem] border bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b px-6 py-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
                Incoming orders
              </p>
              <h2 className="mt-1 text-2xl font-black">Recent Requests</h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="rounded-full border bg-white px-4 py-2 text-sm font-bold outline-none hover:bg-zinc-50"
              >
                <option value="all">All statuses</option>
                <option value="new">New</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="completed">Completed</option>
              </select>

              <button
                onClick={() => exportOrdersAsCSV(filteredOrders)}
                className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-bold text-white hover:bg-black"
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="bg-zinc-50 text-sm text-zinc-500">
                <tr>
                  <th className="px-6 py-4 font-black">Order</th>
                  <th className="px-6 py-4 font-black">Customer</th>
                  <th className="px-6 py-4 font-black">Item</th>
                  <th className="px-6 py-4 font-black">Area</th>
                  <th className="px-6 py-4 font-black">Payment</th>
                  <th className="px-6 py-4 font-black">Status</th>
                  <th className="px-6 py-4 font-black">Total</th>
                  <th className="px-6 py-4 font-black">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="align-top">
                    <td className="px-6 py-5">
                      <p className="font-black">{order.id.slice(0, 12)}</p>
                      <p className="mt-1 text-sm text-zinc-500">
                        {formatTime(order.createdAt)}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <p className="font-bold">{order.name}</p>
                      <p className="mt-1 text-sm text-zinc-500">
                        {order.phone}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <p className="font-bold">{order.item}</p>
                      <p className="mt-1 text-sm text-zinc-500">
                        Qty: {order.quantity}
                      </p>

                      {order.notes && (
                        <p className="mt-1 text-xs text-zinc-400">
                          Note: {order.notes}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      <p className="font-semibold">{order.area}</p>
                      <p className="mt-1 max-w-[220px] text-xs leading-5 text-zinc-500">
                        {order.address}
                      </p>
                    </td>

                    <td className="px-6 py-5 font-semibold">
                      {order.payment}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${statusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="px-6 py-5 font-black">
                      {estimateTotal(order)}
                    </td>

                    <td className="px-6 py-5">
                      <a
                        href={`https://wa.me/92${order.phone.replace(
                          /^0/,
                          ""
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-orange-500 px-4 py-2 text-sm font-black text-white hover:bg-orange-600"
                      >
                        WhatsApp
                      </a>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-sm font-bold text-zinc-500"
                    >
                      No orders found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-[2rem] border bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-black">Security enabled</h3>
            <p className="mt-4 leading-7 text-zinc-600">
              Dashboard is protected with admin password, API rate limiting and
              server-side order validation.
            </p>
          </div>

          <div className="rounded-[2rem] border bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-black">Production next step</h3>
            <p className="mt-4 leading-7 text-zinc-600">
              Later, replace password gate with Supabase Auth, Clerk or NextAuth
              role-based admin access.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}