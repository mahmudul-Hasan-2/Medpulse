import axios from "axios";
import { deleteCookie, getCookie, setCookie } from "@/lib/cookies";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export const ACCESS_TOKEN_COOKIE = "medpulse_access_token";
export const REFRESH_TOKEN_COOKIE = "medpulse_refresh_token";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;
      try {
        const refreshToken = getCookie(REFRESH_TOKEN_COOKIE);
        if (refreshToken) {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          const nextAccess = res.data?.data?.accessToken as string | undefined;
          const nextRefresh = res.data?.data?.refreshToken as
            | string
            | undefined;
          if (nextAccess) {
            setCookie(ACCESS_TOKEN_COOKIE, nextAccess, 60 * 15);
            if (nextRefresh) {
              setCookie(REFRESH_TOKEN_COOKIE, nextRefresh, 60 * 60 * 24 * 7);
            }
            setAuthToken(nextAccess);
            originalRequest.headers.Authorization = `Bearer ${nextAccess}`;
            return api(originalRequest);
          }
        }
      } catch {
        deleteCookie(ACCESS_TOKEN_COOKIE);
        deleteCookie(REFRESH_TOKEN_COOKIE);
        setAuthToken(null);
      }
    }
    return Promise.reject(error);
  },
);
