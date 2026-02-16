import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type CustomersState = {
  search: string;
};

const initialState: CustomersState = {
  search: ""
};

const customersSlice = createSlice({
  name: "customers",
  initialState,
  reducers: {
    setCustomerSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    }
  }
});

export const { setCustomerSearch } = customersSlice.actions;
export default customersSlice.reducer;
