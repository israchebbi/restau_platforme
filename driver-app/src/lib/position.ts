import * as Location from "expo-location";
import { api } from "../api/client";
import { useLocationStore } from "../store/location";
import type { Coords } from "./geo";

async function readAndSend(): Promise<Coords | null> {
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
}

// Asks for the permission if needed. Best effort: returns null on refusal
export async function refreshPosition(): Promise<Coords | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;
    return await readAndSend();
  } catch {
    return null;
  }
}

// Never asks: used by the periodic update once the permission was given
export async function updatePosition(): Promise<Coords | null> {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== "granted") return null;
    return await readAndSend();
  } catch {
    return null;
  }
}