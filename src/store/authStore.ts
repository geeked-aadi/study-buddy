import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";

interface AuthState {
  token: string | null;
  user: User | null;
  isLoggedIn: boolean;
  darkMode: boolean;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
  updateUser: (updates: Partial<User>) => void;
  toggleDarkMode: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isLoggedIn: false,
      darkMode: false,
      setAuth: (token, user) => set({ token, user, isLoggedIn: true }),
      clearAuth: () => set({ token: null, user: null, isLoggedIn: false }),
      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
      toggleDarkMode: () =>
        set((state) => {
          const next = !state.darkMode;
          if (next) document.documentElement.classList.add("dark");
          else document.documentElement.classList.remove("dark");
          return { darkMode: next };
        }),
    }),
    { name: "eduai-auth" }
  )
);
