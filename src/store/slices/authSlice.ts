import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Role, User } from "@/types";

export type AuthState = {
  user: User | null;
  role: Role | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
};

const initialState: AuthState = {
  user: null,
  role: null,
  isAuthenticated: false,
  isHydrated: false
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.role = action.payload.role;
      state.isAuthenticated = true;
      state.isHydrated = true;
    },
    logout: (state) => {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.isHydrated = true;
    },
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.role = action.payload?.role ?? null;
      state.isAuthenticated = Boolean(action.payload);
      state.isHydrated = true;
    }
  }
});

export const { loginSuccess, logout, setUser } = authSlice.actions;
export default authSlice.reducer;
