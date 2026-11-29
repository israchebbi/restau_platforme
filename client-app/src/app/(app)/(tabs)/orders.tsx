import { useMemo } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Button from "../../../components/Button";
import OrderCard from "../../../components/OrderCard";
import { getErrorMessage } from "../../../api/client";
import { useOrders } from "../../../hooks/useOrders";
import { isActive } from "../../../lib/status";
import { useLiveStore } from "../../../store/live";
import { colors } from "../../../theme";
import Skeleton from "../../../components/Skeleton";

export default function Orders() {
  const router = useRouter();
  const connected = useLiveStore((state) => state.connected);
  const { data, isLoading, isRefetching, error, refetch } = useOrders();

  const sections = useMemo(() => {
    const orders = data ?? [];
    return [
      { title: "In progress", data: orders.filter((o) => isActive(o.status)) },
      { title: "Past orders", data: orders.filter((o) => !isActive(o.status)) },
    ].filter((section) => section.data.length > 0);
  }, [data]);

  const showError = error !== null && data === undefined;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Your orders</Text>
        <View style={[styles.pill, connected ? styles.pillLive : styles.pillOffline]}>
          <Text style={[styles.pillText, connected ? styles.pillTextLive : styles.pillTextOffline]}>
            {connected ? "Live" : "Offline"}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.skeletons}>
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} height={100} radius={16} />
          ))}
        </View>
      ) : showError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
          <View style={styles.action}>
            <Button title="Try again" onPress={() => void refetch()} />
          </View>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(order) => String(order.id)}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptyText}>
                Your orders and their live tracking will appear here.
              </Text>
              <View style={styles.action}>
                <Button title="Browse restaurants" onPress={() => router.push("/home")} />
              </View>
            </View>
          }
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionTitle}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              onPress={() => router.push(`/order/${item.id}`)}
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
  pillLive: { backgroundColor: "#dcfce7" },
  pillOffline: { backgroundColor: "#e2e8f0" },
  pillText: { fontSize: 12, fontWeight: "600" },
  pillTextLive: { color: "#15803d" },
  pillTextOffline: { color: colors.muted },
  list: { padding: 20, paddingTop: 4, flexGrow: 1 },
  separator: { height: 12 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginTop: 12,
    marginBottom: 10,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: colors.text },
  emptyText: { fontSize: 15, color: colors.muted, textAlign: "center" },
  action: { width: 200, marginTop: 12 },
    skeletons: { padding: 20, gap: 12 },
});