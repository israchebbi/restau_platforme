import { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Button from "../../../components/Button";
import { getErrorMessage } from "../../../api/client";
import { useMyDeliveries } from "../../../hooks/useDeliveries";
import { formatDateTime } from "../../../lib/formats";
import { STATUS_LABELS, isActiveStatus } from "../../../lib/status";
import { colors } from "../../../theme";

export default function Deliveries() {
  const router = useRouter();
  const { data, isLoading, isRefetching, error, refetch } = useMyDeliveries();

  const active = useMemo(
    () => (data ?? []).filter((delivery) => isActiveStatus(delivery.status)),
    [data]
  );

  const showError = error !== null && data === undefined;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Your deliveries</Text>
      </View>

      {isLoading ? (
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
          data={active}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListHeaderComponent={
            active.length > 0 ? <Text style={styles.section}>In progress</Text> : undefined
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No delivery in progress</Text>
              <Text style={styles.emptyText}>
                Accept an order from the Orders tab to start a delivery.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/delivery/${item.id}`)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <Text style={styles.name}>{item.restaurant.name}</Text>
              <Text style={styles.detail} numberOfLines={2}>
                To: {item.address}
              </Text>
              <Text style={styles.meta}>
                #{item.id} · {formatDateTime(item.createdAt)}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{STATUS_LABELS[item.status]}</Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: "700", color: colors.text },
  list: { padding: 20, paddingTop: 8, flexGrow: 1 },
  separator: { height: 12 },
  section: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 10 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  action: { width: 160 },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.text, textAlign: "center" },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: "center" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 14,
    gap: 4,
  },
  pressed: { opacity: 0.85 },
  name: { fontSize: 18, fontWeight: "700", color: colors.text },
  detail: { fontSize: 14, color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#d1fae5",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 4,
  },
  badgeText: { color: "#047857", fontSize: 12, fontWeight: "600" },
});