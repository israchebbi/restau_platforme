import { useEffect } from "react";
import { AppState } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { useAuthStore } from "../store/auth";
import { useLiveStore } from "../store/live";

// Keeps one live connection while the user is signed in.
// Every status change refreshes the orders list and the open order screen.
export function useOrderEvents() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  const setConnected = useLiveStore((state) => state.setConnected);

  useEffect(() => {
    if (!token) return;

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["order"] });
    };

    const socket = io(process.env.EXPO_PUBLIC_API_URL as string, {
      auth: { token },
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      setConnected(true);
      refresh(); // catches anything missed while offline
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("order:status", refresh);

    // Coming back from the background: fetch the latest state
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });

    return () => {
      subscription.remove();
      socket.disconnect();
      setConnected(false);
    };
  }, [token, queryClient, setConnected]);
}