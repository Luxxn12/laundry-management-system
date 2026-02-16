import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { OrderStatus } from "@/types";

export type OrdersState = {
  search: string;
  status?: OrderStatus;
  serviceType?: "KILOAN" | "SATUAN";
  dateFrom?: string;
  dateTo?: string;
  selectedId?: string | null;
  pageIndex: number;
  pageSize: number;
};

const initialState: OrdersState = {
  search: "",
  pageIndex: 0,
  pageSize: 10
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
      state.pageIndex = 0;
    },
    setStatus: (state, action: PayloadAction<OrderStatus | undefined>) => {
      state.status = action.payload;
      state.pageIndex = 0;
    },
    setServiceType: (state, action: PayloadAction<"KILOAN" | "SATUAN" | undefined>) => {
      state.serviceType = action.payload;
      state.pageIndex = 0;
    },
    setDateRange: (state, action: PayloadAction<{ from?: string; to?: string }>) => {
      state.dateFrom = action.payload.from;
      state.dateTo = action.payload.to;
      state.pageIndex = 0;
    },
    setSelectedId: (state, action: PayloadAction<string | null>) => {
      state.selectedId = action.payload;
    },
    setPagination: (state, action: PayloadAction<{ pageIndex: number; pageSize: number }>) => {
      state.pageIndex = action.payload.pageIndex;
      state.pageSize = action.payload.pageSize;
    }
  }
});

export const {
  setSearch,
  setStatus,
  setServiceType,
  setDateRange,
  setSelectedId,
  setPagination
} = ordersSlice.actions;
export default ordersSlice.reducer;
