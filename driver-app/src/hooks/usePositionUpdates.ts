import { useEffect } from "react";
import { AppState } from "react-native";
import { updatePosition } from "../lib/position";
import { useDriverProfile } from "./useDriverProfile";

const INTERVAL_MS = 30000;

// While the driver is online and the app is open, keep the server position fresh
export function usePositionUpdates() {
  const { data: driver } = useDriverProfile();
  const online = driver?.available === true;

  useEffect(() => {
    if (!online) return;

    const tick = () => {
      if (AppState.currentState === "active") void updatePosition();
    };

    tick();
    const timer = setInterval(tick, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [online]);
}