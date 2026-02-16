import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type InventoryState = {
  selectedItemId?: string | null;
};

const initialState: InventoryState = {
  selectedItemId: null
};

const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {
    setSelectedItemId: (state, action: PayloadAction<string | null>) => {
      state.selectedItemId = action.payload;
    }
  }
});

export const { setSelectedItemId } = inventorySlice.actions;
export default inventorySlice.reducer;
