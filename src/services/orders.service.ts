import { nanoid } from "nanoid";
import { addDays } from "date-fns";
import { mockDb } from "@/mock";
import { withDelay } from "@/services/service-utils";
import { getOrderStatusLabel } from "@/lib/order-status";
import type {
  Order,
  OrderCreateInput,
  OrderStatus,
  Payment,
  PaymentInput
} from "@/types";

export type OrderListParams = {
  search?: string;
  status?: OrderStatus;
  serviceType?: "KILOAN" | "SATUAN";
  outletId?: string;
  dateFrom?: string;
  dateTo?: string;
};

export async function listOrders(params: OrderListParams = {}) {
  let data = [...mockDb.orders];

  if (params.search) {
    const q = params.search.toLowerCase();
    data = data.filter((order) => {
      const customer = mockDb.customers.find((c) => c.id === order.customerId);
      return (
        order.code.toLowerCase().includes(q) ||
        customer?.name.toLowerCase().includes(q) ||
        customer?.phone.includes(q)
      );
    });
  }

  if (params.status) {
    data = data.filter((order) => order.status === params.status);
  }

  if (params.serviceType) {
    data = data.filter((order) => order.serviceType === params.serviceType);
  }

  if (params.outletId) {
    data = data.filter((order) => order.outletId === params.outletId);
  }

  if (params.dateFrom) {
    data = data.filter((order) => new Date(order.createdAt) >= new Date(params.dateFrom!));
  }

  if (params.dateTo) {
    data = data.filter((order) => new Date(order.createdAt) <= new Date(params.dateTo!));
  }

  return withDelay(data);
}

export async function getOrderById(id: string) {
  const order = mockDb.orders.find((item) => item.id === id) ?? null;
  return withDelay(order);
}

export async function getLatestPaymentByOrderId(orderId: string) {
  const payment =
    mockDb.payments
      .filter((item) => item.orderId === orderId)
      .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime())[0] ?? null;
  return withDelay(payment);
}

export async function createOrder(input: OrderCreateInput) {
  const customerId = `cust-${mockDb.customers.length + 1}`;
  const createdAt = new Date();
  const dueAt = addDays(createdAt, input.express ? 1 : 3);

  mockDb.customers.push({
    id: customerId,
    name: input.customer.name,
    phone: input.customer.phone,
    address: input.customer.address,
    createdAt: createdAt.toISOString()
  });

  const itemsTotal = input.items
    ? input.items.reduce((sum, item) => sum + item.qty * item.price, 0)
    : 0;
  const kiloTotal = input.weightKg && input.pricePerKg ? input.weightKg * input.pricePerKg : 0;
  const addOnCharge = input.addOns.includes("EXPRESS") ? 15000 : 0;
  const total = Math.max(itemsTotal + kiloTotal + addOnCharge - input.discount, 0);

  const order: Order = {
    id: `order-${mockDb.orders.length + 1}`,
    code: `ORD-${String(mockDb.orders.length + 1).padStart(4, "0")}`,
    outletId: mockDb.outlets[0].id,
    customerId,
    serviceType: input.serviceType,
    addOns: input.addOns,
    status: "RECEIVED",
    items: (input.items ?? []).map((item) => ({
      id: nanoid(),
      name: item.name,
      qty: item.qty,
      price: item.price
    })),
    weightKg: input.weightKg,
    pricePerKg: input.pricePerKg,
    pickupRequired: input.pickupRequired,
    express: input.express,
    notes: input.notes,
    discount: input.discount,
    total,
    createdAt: createdAt.toISOString(),
    dueAt: dueAt.toISOString(),
    paymentStatus: "UNPAID"
  };

  mockDb.orders.unshift(order);
  return withDelay(order);
}

export async function updateOrder(id: string, dto: Partial<Order>) {
  const index = mockDb.orders.findIndex((order) => order.id === id);
  if (index === -1) return withDelay(null);
  mockDb.orders[index] = { ...mockDb.orders[index], ...dto };
  return withDelay(mockDb.orders[index]);
}

export async function updateStatus(id: string, status: OrderStatus) {
  const order = mockDb.orders.find((item) => item.id === id);
  if (!order) return withDelay(null);
  const canAdvanceStatus =
    order.paymentStatus === "PAID" || status === "RECEIVED" || status === "CANCELLED";
  if (!canAdvanceStatus) {
    return withDelay(null);
  }
  order.status = status;
  mockDb.notifications.unshift({
    id: nanoid(),
    title: "Status Order Berubah",
    body: `${order.code} sekarang ${getOrderStatusLabel(status)}.`,
    type: "INFO",
    createdAt: new Date().toISOString(),
    read: false
  });
  return withDelay(order);
}

export async function assignStaff(id: string, staffId: string) {
  const order = mockDb.orders.find((item) => item.id === id);
  if (!order) return withDelay(null);
  order.assignedStaffId = staffId;
  return withDelay(order);
}

export async function addPayment(id: string, input: PaymentInput) {
  const order = mockDb.orders.find((item) => item.id === id);
  if (!order) return withDelay(null);
  const paidAmount = Math.min(input.amount, order.total);
  const changeAmount = Math.max(input.amount - order.total, 0);
  const payment: Payment = {
    id: nanoid(),
    orderId: id,
    amount: paidAmount,
    receivedAmount: input.amount,
    changeAmount,
    method: input.method,
    paidAt: new Date().toISOString(),
    status: paidAmount >= order.total ? "PAID" : "PARTIAL"
  };
  mockDb.payments.push(payment);
  order.paymentStatus = payment.status;
  return withDelay(payment);
}
