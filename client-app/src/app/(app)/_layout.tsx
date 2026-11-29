import { Redirect, Stack } from "expo-router";
import { useOrderEvents } from "../../hooks/useOrderEvents";
import { useAuthStore } from "../../store/auth";

export default function AppLayout() {
  const isLoggedIn = useAuthStore((state) => state.token !== null);
  useOrderEvents();

  if (!isLoggedIn) return <Redirect href="/login" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="restaurant/[id]" />
      <Stack.Screen name="cart" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="order/[id]" />
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="change-password" />
      <Stack.Screen name="about" />
    </Stack>
  );
}