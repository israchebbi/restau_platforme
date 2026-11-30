import * as Location from "expo-location";
import { api } from "../api/client";
import { useLocationStore } from "../store/location";
import type { Coords } from "./geo";

// Best effort: returns null if the permission is refused or the GPS is off
export async function refreshPosition(): Promise<Coords | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const coords = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
    useLocationStore.getState().setCoords(coords);
    await api.patch("/api/drivers/me/location", coords);
    return coords;
  } catch {
    return null;
  }
}