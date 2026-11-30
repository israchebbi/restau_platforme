import { useEffect } from "react";
import { AppState, Vibration } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { useAuthStore } from "../store/auth";
import { useLiveStore } from "../store/live";
import type { DriverProfile } from "../types";

// One live connection while the driver is signed in and approved
export function useOrderEvents() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  const setConnected = useLiveStore((state) => state.setConnected);

  useEffect(() => {
    if (!token) return;

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ["available-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["my-deliveries"] });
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

    socket.on("order:available", () => {
      const driver = queryClient.getQueryData<DriverProfile>(["driver-profile"]);
      // Only alert a driver who is online
      if (driver?.available) Vibration.vibrate([0, 300, 150, 300]);
      refresh();
    });
    socket.on("order:taken", refresh);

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