export type OrderRecord = {
  id: string;
  name: string;
  phone: string;
  item: string;
  quantity: string;
  area: string;
  address: string;
  payment: string;
  notes: string;
  status: "new" | "confirmed" | "preparing" | "completed";
  createdAt: string;
};

const globalForOrders = globalThis as unknown as {
  restoaiOrders?: OrderRecord[];
};

export const ordersStore: OrderRecord[] =
  globalForOrders.restoaiOrders ?? [];

globalForOrders.restoaiOrders = ordersStore;

// ── Helpers ──────────────────────────────────

export function addOrder(order: Omit<OrderRecord, "id" | "createdAt" | "status">): OrderRecord {
  const newOrder: OrderRecord = {
    ...order,
    id: `order_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };

  ordersStore.push(newOrder);
  return newOrder;
}

export function getOrderById(id: string): OrderRecord | undefined {
  return ordersStore.find((o) => o.id === id);
}

export function updateOrderStatus(
  id: string,
  status: OrderRecord["status"]
): boolean {
  const order = ordersStore.find((o) => o.id === id);
  if (!order) return false;
  order.status = status;
  return true;
}

export function getAllOrders(): OrderRecord[] {
  return [...ordersStore].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}   