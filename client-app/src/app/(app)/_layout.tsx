import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "../../store/auth";

export default function AppLayout() {
  const isLoggedIn = useAuthStore((state) => state.token !== null);

  if (!isLoggedIn) return <Redirect href="/login" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="restaurant/[id]" />
      <Stack.Screen name="cart" />
      <Stack.Screen name="checkout" />
    </Stack>
  );
}