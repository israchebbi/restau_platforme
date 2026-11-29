import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "../../store/auth";

export default function AuthLayout() {
  const isLoggedIn = useAuthStore((state) => state.token !== null);

  if (isLoggedIn) return <Redirect href="/orders" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}