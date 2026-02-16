import { withDelay } from "@/services/service-utils";
import type { AppSettings } from "@/types";

const SETTINGS_STORAGE_KEY = "lms_app_settings";

type AppSettingsPatch = Partial<{
  business: Partial<AppSettings["business"]>;
  operations: Partial<AppSettings["operations"]>;
  notifications: Partial<AppSettings["notifications"]>;
}>;

const defaultAppSettings: AppSettings = {
  business: {
    brandName: "Laundry LMS",
    phone: "081234567890",
    email: "admin@lms.id",
    address: "Jl. Cendana 12, Jakarta",
    invoicePrefix: "ORD"
  },
  operations: {
    defaultServiceType: "KILOAN",
    defaultPricePerKg: 12000,
    defaultDiscount: 0,
    processingSlaDays: 2,
    autoAddPickupDelivery: false
  },
  notifications: {
    sendOrderCreated: true,
    sendOrderReady: true,
    sendPaymentReceived: true,
    lowStockAlert: true,
    dueReminderHours: 6
  },
  updatedAt: new Date().toISOString()
};

let cachedSettings: AppSettings = cloneSettings(defaultAppSettings);
let isHydrated = false;

function cloneSettings(value: AppSettings): AppSettings {
  return {
    business: { ...value.business },
    operations: { ...value.operations },
    notifications: { ...value.notifications },
    updatedAt: value.updatedAt
  };
}

function mergeSettings(
  current: AppSettings,
  patch: AppSettingsPatch,
  updatedAt = new Date().toISOString()
): AppSettings {
  return {
    business: { ...current.business, ...(patch.business ?? {}) },
    operations: { ...current.operations, ...(patch.operations ?? {}) },
    notifications: { ...current.notifications, ...(patch.notifications ?? {}) },
    updatedAt
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  return value as Record<string, unknown>;
}

function sanitizeSettingsPatch(value: unknown): AppSettingsPatch {
  const data = asRecord(value);
  if (!data) return {};

  const patch: AppSettingsPatch = {};

  const business = asRecord(data.business);
  if (business) {
    patch.business = {
      ...(typeof business.brandName === "string" ? { brandName: business.brandName } : {}),
      ...(typeof business.phone === "string" ? { phone: business.phone } : {}),
      ...(typeof business.email === "string" ? { email: business.email } : {}),
      ...(typeof business.address === "string" ? { address: business.address } : {}),
      ...(typeof business.invoicePrefix === "string" ? { invoicePrefix: business.invoicePrefix } : {})
    };
  }

  const operations = asRecord(data.operations);
  if (operations) {
    patch.operations = {
      ...(operations.defaultServiceType === "KILOAN" || operations.defaultServiceType === "SATUAN"
        ? { defaultServiceType: operations.defaultServiceType }
        : {}),
      ...(typeof operations.defaultPricePerKg === "number" && Number.isFinite(operations.defaultPricePerKg)
        ? { defaultPricePerKg: operations.defaultPricePerKg }
        : {}),
      ...(typeof operations.defaultDiscount === "number" && Number.isFinite(operations.defaultDiscount)
        ? { defaultDiscount: operations.defaultDiscount }
        : {}),
      ...(typeof operations.processingSlaDays === "number" && Number.isFinite(operations.processingSlaDays)
        ? { processingSlaDays: operations.processingSlaDays }
        : {}),
      ...(typeof operations.autoAddPickupDelivery === "boolean"
        ? { autoAddPickupDelivery: operations.autoAddPickupDelivery }
        : {})
    };
  }

  const notifications = asRecord(data.notifications);
  if (notifications) {
    patch.notifications = {
      ...(typeof notifications.sendOrderCreated === "boolean"
        ? { sendOrderCreated: notifications.sendOrderCreated }
        : {}),
      ...(typeof notifications.sendOrderReady === "boolean"
        ? { sendOrderReady: notifications.sendOrderReady }
        : {}),
      ...(typeof notifications.sendPaymentReceived === "boolean"
        ? { sendPaymentReceived: notifications.sendPaymentReceived }
        : {}),
      ...(typeof notifications.lowStockAlert === "boolean"
        ? { lowStockAlert: notifications.lowStockAlert }
        : {}),
      ...(typeof notifications.dueReminderHours === "number" && Number.isFinite(notifications.dueReminderHours)
        ? { dueReminderHours: notifications.dueReminderHours }
        : {})
    };
  }

  return patch;
}

function hydrateFromStorage() {
  if (isHydrated || typeof window === "undefined") {
    return;
  }

  isHydrated = true;
  const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
  if (!raw) {
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    const patch = sanitizeSettingsPatch(parsed);
    const parsedRecord = asRecord(parsed);
    const updatedAt = typeof parsedRecord?.updatedAt === "string" ? parsedRecord.updatedAt : cachedSettings.updatedAt;
    cachedSettings = mergeSettings(cachedSettings, patch, updatedAt);
  } catch {
    window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
  }
}

function persistToStorage() {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(cachedSettings));
}

export async function getAppSettings() {
  hydrateFromStorage();
  return withDelay(cloneSettings(cachedSettings));
}

export async function updateAppSettings(patch: AppSettingsPatch) {
  hydrateFromStorage();
  cachedSettings = mergeSettings(cachedSettings, patch);
  persistToStorage();
  return withDelay(cloneSettings(cachedSettings));
}

export async function resetAppSettings() {
  cachedSettings = {
    ...cloneSettings(defaultAppSettings),
    updatedAt: new Date().toISOString()
  };
  persistToStorage();
  return withDelay(cloneSettings(cachedSettings));
}
