"use client";

import { Provider } from "react-redux";
import { useEffect } from "react";
import { store } from "@/store";
import { setUser } from "@/store/slices/authSlice";
import type { User } from "@/types";
import { Toaster } from "sonner";

function AuthHydrator() {
  useEffect(() => {
    const raw = window.localStorage.getItem("lms_session");
    if (!raw) {
      store.dispatch(setUser(null));
      return;
    }

    try {
      const user = JSON.parse(raw) as User;
      store.dispatch(setUser(user));
    } catch {
      window.localStorage.removeItem("lms_session");
      store.dispatch(setUser(null));
    }
  }, []);

  return null;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthHydrator />
      {children}
      <Toaster
        richColors
        position="top-right"
        toastOptions={{
          className: "rounded-[10px] border border-white/80 bg-white/95 shadow-[0_14px_28px_rgba(15,23,42,0.16)]"
        }}
      />
    </Provider>
  );
}
