import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/store/slices/authSlice";
import uiReducer from "@/store/slices/uiSlice";
import ordersReducer from "@/store/slices/ordersSlice";
import customersReducer from "@/store/slices/customersSlice";
import inventoryReducer from "@/store/slices/inventorySlice";
import notificationsReducer from "@/store/slices/notificationsSlice";
import { baseApi } from "@/store/api/baseApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    orders: ordersReducer,
    customers: customersReducer,
    inventory: inventoryReducer,
    notifications: notificationsReducer,
    [baseApi.reducerPath]: baseApi.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(baseApi.middleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
