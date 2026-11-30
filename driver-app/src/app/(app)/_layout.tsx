import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, Stack } from "expo-router";
import Button from "../../components/Button";
import StatusScreen from "../../components/StatusScreen";
import { getErrorMessage } from "../../api/client";
import { useDriverProfile } from "../../hooks/useDriverProfile";
import { useAuthStore } from "../../store/auth";
import { colors } from "../../theme";
import { useOrderEvents } from "../../hooks/useOrderEvents";
import { useDriverTracking } from "../../hooks/useDriverTracking";

// Rendered only for approved drivers: it keeps the live connection open
function ApprovedApp() {
  useOrderEvents();
  useDriverTracking();
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="delivery/[id]" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
function DriverGate() {
  const logout = useAuthStore((state) => state.logout);
  const { data, isLoading, isRefetching, error, refetch } = useDriverProfile();

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
          <View style={styles.actions}>
            <Button title="Try again" onPress={() => void refetch()} />
            <Button title="Sign out" variant="outline" onPress={() => void logout()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (data?.status === "PENDING") {
    return (
      <StatusScreen
        icon="time-outline"
        tint="#d97706"
        title="Your application is under review"
        text="Our team is checking your details. This screen updates by itself as soon as you are approved."
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        onSignOut={() => void logout()}
      />
    );
  }

  if (data?.status === "REJECTED") {
    return (
      <StatusScreen
        icon="close-circle-outline"
        tint={colors.danger}
        title="Your application was not approved"
        text="You cannot take deliveries with this account. Contact the platform team if you think this is a mistake."
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        onSignOut={() => void logout()}
      />
    );
  }

    return <ApprovedApp />;
}

export default function AppLayout() {
  const isLoggedIn = useAuthStore((state) => state.token !== null);

  if (!isLoggedIn) return <Redirect href="/login" />;

  return <DriverGate />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
    backgroundColor: colors.background,
  },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  actions: { alignSelf: "stretch", gap: 12 },
});