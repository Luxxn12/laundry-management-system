import { nanoid } from "nanoid";
import { addDays, subDays } from "date-fns";
import type {
  AddOn,
  Customer,
  DeliveryTask,
  InventoryItem,
  InventoryTxn,
  Notification,
  Order,
  OrderItem,
  OrderStatus,
  Outlet,
  Payment,
  PaymentStatus,
  Role,
  User
} from "@/types";
import { randomFrom } from "@/lib/utils";

const firstNames = ["Alya", "Bima", "Citra", "Damar", "Elang", "Farah", "Gita", "Hadi", "Intan", "Jaya", "Kiki", "Laras"];
const lastNames = ["Putra", "Sari", "Wibowo", "Pratama", "Utami", "Saputra", "Nugroho", "Wijaya", "Santoso"];
const streets = ["Jl. Melati", "Jl. Mawar", "Jl. Kenanga", "Jl. Anggrek", "Jl. Cendana"];
const itemNames = ["Kemeja", "Celana", "Jaket", "Blazer", "Bedcover", "Kaos", "Dress"];

const serviceTypes = ["KILOAN", "SATUAN"] as const;
const orderStatuses: OrderStatus[] = [
  "RECEIVED",
  "WASHING",
  "DRYING",
  "FINISHING",
  "READY",
  "DELIVERING",
  "PICKED_UP",
  "COMPLETED",
  "CANCELLED"
];

function resolvePaymentStatusForOrder(status: OrderStatus): PaymentStatus {
  if (status === "RECEIVED" || status === "CANCELLED") {
    return Math.random() > 0.5 ? "PAID" : "UNPAID";
  }
  return "PAID";
}

export const outlets: Outlet[] = [
  {
    id: "outlet-1",
    name: "LMS Central",
    city: "Jakarta",
    address: "Jl. Cendana 12",
    isActive: true
  },
  {
    id: "outlet-2",
    name: "LMS Selatan",
    city: "Bandung",
    address: "Jl. Mawar 45",
    isActive: true
  },
  {
    id: "outlet-3",
    name: "LMS Timur",
    city: "Surabaya",
    address: "Jl. Melati 9",
    isActive: true
  }
];

const demoUsers: Array<Omit<User, "id">> = [
  { name: "Admin LMS", email: "admin@lms.id", role: "ADMIN", outletId: "outlet-1" },
  { name: "Supervisor Central", email: "supervisor.central@lms.id", role: "SUPERVISOR", outletId: "outlet-1" },
  { name: "Operator Central", email: "operator.central@lms.id", role: "OPERATOR", outletId: "outlet-1" },
  { name: "Courier Central", email: "courier.central@lms.id", role: "COURIER", outletId: "outlet-1" },
  { name: "Supervisor Selatan", email: "supervisor.selatan@lms.id", role: "SUPERVISOR", outletId: "outlet-2" },
  { name: "Operator Selatan", email: "operator.selatan@lms.id", role: "OPERATOR", outletId: "outlet-2" },
  { name: "Courier Timur", email: "courier.timur@lms.id", role: "COURIER", outletId: "outlet-3" },
  { name: "Operator Timur", email: "operator.timur@lms.id", role: "OPERATOR", outletId: "outlet-3" }
];

export function generateUsers(count = 8): User[] {
  const seededUsers = demoUsers.map((user, index) => ({
    id: `user-${index + 1}`,
    ...user
  }));

  if (count <= seededUsers.length) {
    return seededUsers.slice(0, count);
  }

  const roles: Role[] = ["ADMIN", "SUPERVISOR", "OPERATOR", "COURIER"];
  const extraUsers = Array.from({ length: count - seededUsers.length }).map((_, index) => {
    const name = `${randomFrom(firstNames)} ${randomFrom(lastNames)}`;
    return {
      id: `user-${seededUsers.length + index + 1}`,
      name,
      email: `${name.toLowerCase().replace(/\s/g, ".")}@lms.id`,
      role: roles[index % roles.length],
      outletId: randomFrom(outlets).id
    };
  });

  return [...seededUsers, ...extraUsers];
}

export function generateCustomers(count = 50): Customer[] {
  return Array.from({ length: count }).map((_, index) => {
    const name = `${randomFrom(firstNames)} ${randomFrom(lastNames)}`;
    return {
      id: `cust-${index + 1}`,
      name,
      phone: `08${Math.floor(100000000 + Math.random() * 899999999)}`,
      address: `${randomFrom(streets)} No. ${Math.floor(Math.random() * 120)}`,
      createdAt: subDays(new Date(), Math.floor(Math.random() * 60)).toISOString()
    };
  });
}

function generateOrderItems(): OrderItem[] {
  const count = Math.floor(Math.random() * 4) + 1;
  return Array.from({ length: count }).map(() => ({
    id: nanoid(),
    name: randomFrom(itemNames),
    qty: Math.floor(Math.random() * 4) + 1,
    price: Math.floor(Math.random() * 15000) + 8000
  }));
}

function randomAddOns(): AddOn[] {
  const all: AddOn[] = ["IRONING", "FRAGRANCE", "FOLDING", "EXPRESS", "PICKUP_DELIVERY"];
  return all.filter(() => Math.random() > 0.55);
}

export function generateOrders(customers: Customer[], count = 120): Order[] {
  return Array.from({ length: count }).map((_, index) => {
    const serviceType = randomFrom([...serviceTypes]);
    const items = serviceType === "SATUAN" ? generateOrderItems() : [];
    const weightKg = serviceType === "KILOAN" ? Number((Math.random() * 6 + 2).toFixed(1)) : undefined;
    const pricePerKg = serviceType === "KILOAN" ? 12000 : undefined;
    const itemsTotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const kiloTotal = weightKg && pricePerKg ? weightKg * pricePerKg : 0;
    const discount = Math.floor(Math.random() * 15000);
    const addOns = randomAddOns();
    const addOnCharge = addOns.includes("EXPRESS") ? 15000 : 0;
    const total = Math.max(itemsTotal + kiloTotal + addOnCharge - discount, 0);
    const createdAt = subDays(new Date(), Math.floor(Math.random() * 20));
    const dueAt = addDays(createdAt, Math.floor(Math.random() * 4) + 1);
    const status = randomFrom(orderStatuses);
    const paymentStatus = resolvePaymentStatusForOrder(status);
    return {
      id: `order-${index + 1}`,
      code: `ORD-${String(index + 1).padStart(4, "0")}`,
      outletId: randomFrom(outlets).id,
      customerId: randomFrom(customers).id,
      serviceType,
      addOns,
      status,
      items,
      weightKg,
      pricePerKg,
      pickupRequired: addOns.includes("PICKUP_DELIVERY"),
      express: addOns.includes("EXPRESS"),
      notes: Math.random() > 0.7 ? "Pisahkan warna terang" : undefined,
      discount,
      total,
      createdAt: createdAt.toISOString(),
      dueAt: dueAt.toISOString(),
      paymentStatus
    };
  });
}

export function generateInventory(count = 20): InventoryItem[] {
  const names = [
    "Detergen Premium",
    "Pewangi Floral",
    "Plastik Laundry",
    "Hanger",
    "Oxygen Bleach",
    "Softener",
    "Label Tag",
    "Kardus Packing"
  ];
  return Array.from({ length: count }).map((_, index) => ({
    id: `inv-${index + 1}`,
    name: randomFrom(names),
    unit: Math.random() > 0.5 ? "pcs" : "liter",
    stock: Math.floor(Math.random() * 200) + 20,
    minStock: 40,
    outletId: randomFrom(outlets).id
  }));
}

export function generateInventoryTxns(items: InventoryItem[], count = 40): InventoryTxn[] {
  return Array.from({ length: count }).map(() => ({
    id: nanoid(),
    itemId: randomFrom(items).id,
    type: Math.random() > 0.5 ? "IN" : "OUT",
    qty: Math.floor(Math.random() * 10) + 1,
    note: Math.random() > 0.7 ? "Penyesuaian stok" : undefined,
    createdAt: subDays(new Date(), Math.floor(Math.random() * 30)).toISOString()
  }));
}

export function generateDeliveryTasks(orders: Order[], count = 20): DeliveryTask[] {
  return Array.from({ length: count }).map((_, index) => {
    const order = randomFrom(orders);
    return {
      id: `task-${index + 1}`,
      orderId: order.id,
      type: Math.random() > 0.5 ? "PICKUP" : "DELIVERY",
      address: `${randomFrom(streets)} No. ${Math.floor(Math.random() * 120)}`,
      status: Math.random() > 0.7 ? "DELIVERED" : Math.random() > 0.4 ? "EN_ROUTE" : "PICKED_UP",
      assignedCourierId: Math.random() > 0.4 ? "user-4" : undefined,
      scheduledAt: addDays(new Date(), Math.floor(Math.random() * 3) - 1).toISOString()
    };
  });
}

export function generatePayments(orders: Order[]): Payment[] {
  return orders
    .filter((order) => order.paymentStatus === "PAID")
    .map((order) => ({
      id: nanoid(),
      orderId: order.id,
      amount: order.total,
      receivedAmount: order.total,
      changeAmount: 0,
      method: Math.random() > 0.5 ? "TRANSFER" : "CASH",
      paidAt: subDays(new Date(), Math.floor(Math.random() * 5)).toISOString(),
      status: order.paymentStatus
    }));
}

export function generateNotifications(count = 25): Notification[] {
  return Array.from({ length: count }).map((_, index) => ({
    id: `notif-${index + 1}`,
    title: "Update Status Order",
    body: `Order ORD-${String(index + 10).padStart(4, "0")} sudah siap diambil.`,
    type: Math.random() > 0.7 ? "WARNING" : Math.random() > 0.4 ? "SUCCESS" : "INFO",
    createdAt: subDays(new Date(), Math.floor(Math.random() * 10)).toISOString(),
    read: Math.random() > 0.6
  }));
}

export const seed = () => {
  const users = generateUsers(8);
  const customers = generateCustomers(50);
  const orders = generateOrders(customers, 120);
  const inventory = generateInventory(20);
  const inventoryTxns = generateInventoryTxns(inventory, 40);
  const deliveryTasks = generateDeliveryTasks(orders, 20);
  const payments = generatePayments(orders);
  const notifications = generateNotifications(25);

  return {
    users,
    customers,
    orders,
    inventory,
    inventoryTxns,
    deliveryTasks,
    payments,
    notifications
  };
};
