import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import AvailableOrderCard from "../../../components/AvailableOrderCard";
import Button from "../../../components/Button";
import { api, getErrorMessage } from "../../../api/client";
import { useAvailableOrders } from "../../../hooks/useAvailableOrders";
import { useDriverProfile } from "../../../hooks/useDriverProfile";
import { distanceKm } from "../../../lib/geo";
import { refreshPosition } from "../../../lib/position";
import { useLiveStore } from "../../../store/live";
import { useLocationStore } from "../../../store/location";
import { colors } from "../../../theme";

export default function Orders() {
  const queryClient = useQueryClient();
  const connected = useLiveStore((state) => state.connected);
  const coords = useLocationStore((state) => state.coords);

  const { data: driver } = useDriverProfile();
  const online = driver?.available === true;
  const { data, isLoading, isRefetching, error, refetch } =
    useAvailableOrders(online);

  const [switching, setSwitching] = useState(false);
  const [switchError, setSwitchError] = useState("");

  // Nearest first when the position is known, otherwise oldest first
  const orders = useMemo(() => {
    const list = (data ?? []).map((order) => ({
      order,
      distance: coords ? distanceKm(coords, order.restaurant) : null,
    }));
    return list.sort((a, b) => {
      if (a.distance === null || b.distance === null) return 0;
      return a.distance - b.distance;
    });
  }, [data, coords]);

  async function toggle(next: boolean) {
    setSwitching(true);
    setSwitchError("");
    try {
      if (next) await refreshPosition(); // optional: used for distances
      await api.patch("/api/drivers/me/availability", { available: next });
      await queryClient.invalidateQueries({ queryKey: ["driver-profile"] });
    } catch (err) {
      setSwitchError(getErrorMessage(err));
    } finally {
      setSwitching(false);
    }
  }

  function handleAccept() {
    Alert.alert("Accept order", "Accepting orders comes in the next step.");
  }

  const showError = error !== null && data === undefined;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Available orders</Text>
        <View style={[styles.pill, connected ? styles.pillLive : styles.pillOffline]}>
          <Text
            style={[styles.pillText, connected ? styles.pillTextLive : styles.pillTextOffline]}
          >
            {connected ? "Live" : "Offline"}
          </Text>
        </View>
      </View>

      <View style={[styles.status, online && styles.statusOnline]}>
        <View style={styles.statusInfo}>
          <Text style={styles.statusTitle}>
            {online ? "You are online" : "You are offline"}
          </Text>
          <Text style={styles.statusText}>
            {online
              ? "You will be alerted when an order is ready."
              : "Go online to see and accept orders."}
          </Text>
        </View>
        <Switch
          value={online}
          onValueChange={(value) => void toggle(value)}
          disabled={switching || !driver}
          trackColor={{ false: "#cbd5e1", true: colors.primary }}
          thumbColor="#ffffff"
        />
      </View>

      {switchError !== "" && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{switchError}</Text>
        </View>
      )}

      {!online ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>You are offline</Text>
          <Text style={styles.emptyText}>
            Turn the switch on to see the orders that are ready for pickup.
          </Text>
        </View>
      ) : isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : showError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
          <View style={styles.action}>
            <Button title="Try again" onPress={() => void refetch()} />
          </View>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.order.id)}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                void refreshPosition();
                void refetch();
              }}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No orders ready right now</Text>
              <Text style={styles.emptyText}>
                New orders appear here automatically. Pull down to refresh.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <AvailableOrderCard
              order={item.order}
              distance={item.distance}
              onAccept={handleAccept}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: { fontSize: 26, fontWeight: "700", color: colors.text },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillLive: { backgroundColor: "#d1fae5" },
  pillOffline: { backgroundColor: "#e2e8f0" },
  pillText: { fontSize: 12, fontWeight: "600" },
  pillTextLive: { color: "#047857" },
  pillTextOffline: { color: colors.muted },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 8,
    padding: 14,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusOnline: { borderColor: colors.primary, backgroundColor: "#ecfdf5" },
  statusInfo: { flex: 1, gap: 2 },
  statusTitle: { fontSize: 17, fontWeight: "700", color: colors.text },
  statusText: { fontSize: 13, color: colors.muted },
  errorBox: {
    backgroundColor: colors.dangerBg,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  errorText: { color: colors.danger, fontSize: 14, textAlign: "center" },
  list: { padding: 20, paddingTop: 8, flexGrow: 1 },
  separator: { height: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.text, textAlign: "center" },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: "center" },
  action: { width: 160, marginTop: 8 },
});