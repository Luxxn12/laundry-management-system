import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type UiState = {
  sidebarCollapsed: boolean;
  activeOutlet: string | null;
};

const initialState: UiState = {
  sidebarCollapsed: false,
  activeOutlet: null
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    setActiveOutlet: (state, action: PayloadAction<string | null>) => {
      state.activeOutlet = action.payload;
    }
  }
});

export const { toggleSidebar, setActiveOutlet, setSidebarCollapsed } = uiSlice.actions;
export default uiSlice.reducer;
