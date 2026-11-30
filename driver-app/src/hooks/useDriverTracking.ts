import { useEffect } from "react";
import { AppState } from "react-native";
import * as Location from "expo-location";
import { api } from "../api/client";
import { isActiveStatus } from "../lib/status";
import { useLocationStore } from "../store/location";
import { useMyDeliveries } from "./useDeliveries";
import { useDriverProfile } from "./useDriverProfile";

const SEND_EVERY_MS = 15000; // at most one update to the server every 15 s
const MIN_DISTANCE_M = 25; // ignore moves smaller than 25 m

// Shares the driver's position with the server while the app is open and the
// driver is online or has a delivery in progress (the customer can follow it).
// Foreground only: watchPositionAsync stops when the app goes to the background.
export function useDriverTracking() {
  const { data: driver } = useDriverProfile();
  const { data: deliveries } = useMyDeliveries();

  const online = driver?.available === true;
  const delivering = (deliveries ?? []).some((delivery) => isActiveStatus(delivery.status));
  const tracking = online || delivering;

  useEffect(() => {
    if (!tracking) return;

    let cancelled = false;
    let subscription: Location.LocationSubscription | null = null;
    let lastSent = 0;

    async function start() {
      if (subscription) return;

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted" || cancelled) return;

      const created = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: MIN_DISTANCE_M,
          timeInterval: SEND_EVERY_MS,
        },
        (position) => {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          useLocationStore.getState().setCoords(coords);

          const now = Date.now();
          if (now - lastSent < SEND_EVERY_MS) return;
          lastSent = now;
          // Best effort: a failed update is replaced by the next one
          api.patch("/api/drivers/me/location", coords).catch(() => {});
        }
      );

      // The effect may have been cleaned up, or started twice, while we waited
      if (cancelled || subscription) {
        created.remove();
        return;
      }
      subscription = created;
    }

    function stop() {
      subscription?.remove();
      subscription = null;
    }

    start().catch(() => {});

    // Pause in the background, resume when the app comes back
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        start().catch(() => {});
      } else {
        stop();
      }
    });

    return () => {
      cancelled = true;
      appState.remove();
      stop();
    };
  }, [tracking]);
}