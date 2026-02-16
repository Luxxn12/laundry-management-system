import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Notification } from "@/types";

export type NotificationsState = {
  items: Notification[];
};

const initialState: NotificationsState = {
  items: []
};

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<Notification[]>) => {
      state.items = action.payload;
    },
    markRead: (state, action: PayloadAction<string>) => {
      const notif = state.items.find((item) => item.id === action.payload);
      if (notif) notif.read = true;
    }
  }
});

export const { setNotifications, markRead } = notificationsSlice.actions;
export default notificationsSlice.reducer;
