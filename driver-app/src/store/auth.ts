import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { api, setAuthToken, setUnauthorizedHandler } from "../api/client";
import { queryClient } from "../lib/queryClient";
import type { AuthResponse, User } from "../types";

// Different keys from the client app, so the two apps never share a session
const TOKEN_KEY = "driver-token";
const USER_KEY = "driver-user";

interface AuthState {
  user: User | null;
  token: string | null;
  ready: boolean; // true once the stored session has been read
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  ready: false,

  hydrate: async () => {
    try {
      const [token, rawUser] = await Promise.all([
        SecureStore.getItemAsync(TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
      ]);
      if (token && rawUser) {
        const user = JSON.parse(rawUser) as User;
        if (user.role === "DRIVER") {
          setAuthToken(token);
          set({ token, user });
        }
      }
    } catch {
      // unreadable storage: start signed out
    } finally {
      set({ ready: true });
    }
  },

  login: async (email, password) => {
    const { data } = await api.post<AuthResponse>("/api/auth/login", {
      email,
      password,
    });
    if (data.user.role !== "DRIVER") {
      throw new Error(
        "This app is for drivers. Clients use the client app and restaurants use the web dashboard."
      );
    }
    await SecureStore.setItemAsync(TOKEN_KEY, data.token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(data.user));
    setAuthToken(data.token);
    set({ user: data.user, token: data.token });
  },

  logout: async () => {
    queryClient.clear();
    setAuthToken(null);
    set({ user: null, token: null });
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  },
}));

// An expired token or a blocked account signs the driver out
setUnauthorizedHandler(() => {
  void useAuthStore.getState().logout();
});