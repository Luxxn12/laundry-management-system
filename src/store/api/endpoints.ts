import { baseApi } from "@/store/api/baseApi";
import {
  listOrders,
  getOrderById,
  createOrder,
  updateStatus,
  addPayment
} from "@/services/orders.service";
import { listCustomers, getCustomerById } from "@/services/customers.service";
import { listInventory, createInventoryTxn } from "@/services/inventory.service";
import { listNotifications } from "@/services/notifications.service";
import { listUsers } from "@/services/users.service";
import type { InventoryTxnInput, OrderCreateInput, PaymentInput } from "@/types";
import type { OrderStatus } from "@/types";

export const apiEndpoints = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listOrders: builder.query({
      queryFn: async (params) => {
        const data = await listOrders(params);
        return { data };
      },
      providesTags: ["Orders"]
    }),
    getOrderById: builder.query({
      queryFn: async (id: string) => {
        const data = await getOrderById(id);
        return { data };
      },
      providesTags: ["Orders"]
    }),
    createOrder: builder.mutation({
      queryFn: async (payload: OrderCreateInput) => {
        const data = await createOrder(payload);
        return { data };
      },
      invalidatesTags: ["Orders"]
    }),
    updateOrderStatus: builder.mutation({
      queryFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
        const data = await updateStatus(id, status);
        return { data };
      },
      invalidatesTags: ["Orders", "Notifications"]
    }),
    addOrderPayment: builder.mutation({
      queryFn: async ({ id, payment }: { id: string; payment: PaymentInput }) => {
        const data = await addPayment(id, payment);
        return { data };
      },
      invalidatesTags: ["Orders"]
    }),
    listCustomers: builder.query({
      queryFn: async (search?: string) => {
        const data = await listCustomers(search);
        return { data };
      },
      providesTags: ["Customers"]
    }),
    getCustomerById: builder.query({
      queryFn: async (id: string) => {
        const data = await getCustomerById(id);
        return { data };
      },
      providesTags: ["Customers"]
    }),
    listInventory: builder.query({
      queryFn: async (outletId?: string) => {
        const data = await listInventory(outletId);
        return { data };
      },
      providesTags: ["Inventory"]
    }),
    createInventoryTxn: builder.mutation({
      queryFn: async ({ itemId, payload }: { itemId: string; payload: InventoryTxnInput }) => {
        const data = await createInventoryTxn(itemId, payload);
        return { data };
      },
      invalidatesTags: ["Inventory"]
    }),
    listNotifications: builder.query({
      queryFn: async () => {
        const data = await listNotifications();
        return { data };
      },
      providesTags: ["Notifications"]
    }),
    listUsers: builder.query({
      queryFn: async () => {
        const data = await listUsers();
        return { data };
      },
      providesTags: ["Users"]
    })
  }),
  overrideExisting: false
});

export const {
  useListOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
  useAddOrderPaymentMutation,
  useListCustomersQuery,
  useGetCustomerByIdQuery,
  useListInventoryQuery,
  useCreateInventoryTxnMutation,
  useListNotificationsQuery,
  useListUsersQuery
} = apiEndpoints;
