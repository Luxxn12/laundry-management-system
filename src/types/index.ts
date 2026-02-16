import { z } from "zod";

export const roleEnum = z.enum(["ADMIN", "SUPERVISOR", "OPERATOR", "COURIER"]);
export type Role = z.infer<typeof roleEnum>;

export const permissionEnum = z.enum([
  "VIEW_REPORTS",
  "MANAGE_STAFF",
  "MANAGE_OUTLETS",
  "MANAGE_INVENTORY",
  "MANAGE_ORDERS",
  "MANAGE_DELIVERY",
  "VIEW_CUSTOMERS"
]);
export type Permission = z.infer<typeof permissionEnum>;

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  outletId?: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: string;
};

export type Outlet = {
  id: string;
  name: string;
  city: string;
  address: string;
  isActive: boolean;
};

export type BusinessSettings = {
  brandName: string;
  phone: string;
  email: string;
  address: string;
  invoicePrefix: string;
};

export type OperationalSettings = {
  defaultServiceType: ServiceType;
  defaultPricePerKg: number;
  defaultDiscount: number;
  processingSlaDays: number;
  autoAddPickupDelivery: boolean;
};

export type NotificationSettings = {
  sendOrderCreated: boolean;
  sendOrderReady: boolean;
  sendPaymentReceived: boolean;
  lowStockAlert: boolean;
  dueReminderHours: number;
};

export type AppSettings = {
  business: BusinessSettings;
  operations: OperationalSettings;
  notifications: NotificationSettings;
  updatedAt: string;
};

export const serviceTypeEnum = z.enum(["KILOAN", "SATUAN"]);
export type ServiceType = z.infer<typeof serviceTypeEnum>;

export const addOnEnum = z.enum(["IRONING", "FRAGRANCE", "FOLDING", "EXPRESS", "PICKUP_DELIVERY"]);
export type AddOn = z.infer<typeof addOnEnum>;

export const orderStatusEnum = z.enum([
  "RECEIVED",
  "WASHING",
  "DRYING",
  "FINISHING",
  "READY",
  "DELIVERING",
  "PICKED_UP",
  "COMPLETED",
  "CANCELLED"
]);
export type OrderStatus = z.infer<typeof orderStatusEnum>;

export type OrderItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
};

export type PaymentStatus = "UNPAID" | "PARTIAL" | "PAID";
export type PaymentMethod = "CASH" | "TRANSFER" | "EWALLET";

export type Payment = {
  id: string;
  orderId: string;
  amount: number;
  receivedAmount: number;
  changeAmount: number;
  method: PaymentMethod;
  paidAt: string;
  status: PaymentStatus;
};

export type Invoice = {
  id: string;
  orderId: string;
  total: number;
  discount: number;
  paid: number;
  balance: number;
  issuedAt: string;
};

export type Order = {
  id: string;
  code: string;
  outletId: string;
  customerId: string;
  serviceType: ServiceType;
  addOns: AddOn[];
  status: OrderStatus;
  items: OrderItem[];
  weightKg?: number;
  pricePerKg?: number;
  pickupRequired: boolean;
  express: boolean;
  notes?: string;
  discount: number;
  total: number;
  createdAt: string;
  dueAt: string;
  assignedStaffId?: string;
  paymentStatus: PaymentStatus;
};

export type InventoryItem = {
  id: string;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
  outletId: string;
};

export type InventoryTxn = {
  id: string;
  itemId: string;
  type: "IN" | "OUT";
  qty: number;
  createdAt: string;
  note?: string;
  userId?: string;
};

export type DeliveryTask = {
  id: string;
  orderId: string;
  type: "PICKUP" | "DELIVERY";
  address: string;
  status: "PICKED_UP" | "EN_ROUTE" | "DELIVERED";
  assignedCourierId?: string;
  scheduledAt: string;
};

export type AuditLog = {
  id: string;
  entity: "ORDER" | "PAYMENT" | "INVENTORY" | "DELIVERY";
  entityId: string;
  message: string;
  userId: string;
  createdAt: string;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  type: "INFO" | "WARNING" | "SUCCESS";
  createdAt: string;
  read: boolean;
};

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter")
});

export const customerSchema = z.object({
  name: z.string().min(2, "Nama wajib diisi"),
  phone: z.string().min(8, "No telp wajib diisi"),
  address: z.string().min(5, "Alamat wajib diisi")
});

export const orderItemSchema = z.object({
  name: z.string().min(2),
  qty: z.number().min(1),
  price: z.number().min(0)
});

export const orderCreateSchema = z
  .object({
    customer: customerSchema,
    serviceType: serviceTypeEnum,
    express: z.boolean(),
    pickupRequired: z.boolean(),
    addOns: z.array(addOnEnum),
    items: z.array(orderItemSchema).optional(),
    weightKg: z.number().optional(),
    pricePerKg: z.number().optional(),
    discount: z.number().min(0),
    notes: z.string().optional()
  })
  .superRefine((data, ctx) => {
    const itemsTotal = (data.items ?? []).reduce((sum, item) => sum + item.qty * item.price, 0);
    const kiloTotal = (data.weightKg ?? 0) * (data.pricePerKg ?? 0);
    const addOnCharge = data.addOns.includes("EXPRESS") ? 15000 : 0;
    const subTotal = itemsTotal + kiloTotal + addOnCharge;

    if (data.discount > subTotal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Diskon tidak boleh melebihi subtotal",
        path: ["discount"]
      });
    }

    if (data.serviceType === "SATUAN") {
      if (!data.items || data.items.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Item satuan wajib diisi",
          path: ["items"]
        });
      }
    }

    if (data.serviceType === "KILOAN") {
      if (!data.weightKg || data.weightKg <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Berat wajib diisi",
          path: ["weightKg"]
        });
      }
      if (!data.pricePerKg || data.pricePerKg <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Harga per kg wajib diisi",
          path: ["pricePerKg"]
        });
      }
    }
  });

export const paymentSchema = z.object({
  amount: z.number().min(1, "Nominal wajib"),
  method: z.enum(["CASH", "TRANSFER", "EWALLET"])
});

export const inventoryTxnSchema = z.object({
  type: z.enum(["IN", "OUT"]),
  qty: z.number().min(1),
  note: z.string().optional()
});

export const outletSchema = z.object({
  name: z.string().min(2),
  city: z.string().min(2),
  address: z.string().min(5)
});

export const userSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: roleEnum
});

export type OrderCreateInput = z.infer<typeof orderCreateSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type InventoryTxnInput = z.infer<typeof inventoryTxnSchema>;
