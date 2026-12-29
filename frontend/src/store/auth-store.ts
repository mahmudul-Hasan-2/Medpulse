"use client";

import { create } from "zustand";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  api,
  setAuthToken,
} from "@/lib/api";
import { deleteCookie, getCookie, setCookie } from "@/lib/cookies";

export type UserRole =
  | "PATIENT"
  | "DOCTOR"
  | "RECEPTIONIST"
  | "LAB_TECH"
  | "ADMIN";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  loading: boolean;
  setSession: (
    user: AuthUser,
    accessToken: string,
    refreshToken?: string,
  ) => void;
  hydrate: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  loading: false,

  setSession: (user, accessToken, refreshToken) => {
    setCookie(ACCESS_TOKEN_COOKIE, accessToken, 60 * 15);
    if (refreshToken) {
      setCookie(REFRESH_TOKEN_COOKIE, refreshToken, 60 * 60 * 24 * 7);
    }
    setAuthToken(accessToken);
    set({ user, accessToken });
  },

  hydrate: async () => {
    const token = getCookie(ACCESS_TOKEN_COOKIE);
    if (!token) return;
    set({ loading: true, accessToken: token });
    setAuthToken(token);
    try {
      const res = await api.get("/auth/me");
      if (res.data?.data?.user) {
        set({ user: res.data.data.user });
      }
    } catch {
      deleteCookie(ACCESS_TOKEN_COOKIE);
      deleteCookie(REFRESH_TOKEN_COOKIE);
      set({ user: null, accessToken: null });
    } finally {
      set({ loading: false });
    }
  },

  logout: () => {
    deleteCookie(ACCESS_TOKEN_COOKIE);
    deleteCookie(REFRESH_TOKEN_COOKIE);
    setAuthToken(null);
    set({ user: null, accessToken: null });
  },
}));
