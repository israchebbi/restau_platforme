import { useMemo } from "react";
import {
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Button from "../../../components/Button";
import EarningsSummary from "../../../components/EarningsSummary";
import Skeleton from "../../../components/Skeleton";
import { getErrorMessage } from "../../../api/client";
import { useMyDeliveries } from "../../../hooks/useDeliveries";
import { computeEarnings } from "../../../lib/earnings";
import { formatDateTime, formatPrice } from "../../../lib/formats";
import { STATUS_LABELS, isActiveStatus } from "../../../lib/status";
import { colors } from "../../../theme";
import type { DeliverySummary } from "../../../types";

function DeliveryRow({
  delivery,
  active,
  onPress,
}: {
  delivery: DeliverySummary;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        active && styles.cardActive,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={1}>
          {delivery.restaurant.name}
        </Text>
        {!active && (
          <Text style={styles.fee}>+{formatPrice(Number(delivery.deliveryFee) || 0)}</Text>
        )}
      </View>
      <Text style={styles.detail} numberOfLines={2}>
        To: {delivery.address}
      </Text>
      <Text style={styles.meta}>
        #{delivery.id} · {formatDateTime(delivery.createdAt)} ·{" "}
        {delivery.paymentMode === "CASH" ? "Cash" : "Paid online"}
      </Text>
      {active && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{STATUS_LABELS[delivery.status]}</Text>
        </View>
      )}
    </Pressable>
  );
}

export default function Deliveries() {
  const router = useRouter();
  const { data, isLoading, isRefetching, error, refetch } = useMyDeliveries();

  const sections = useMemo(() => {
    const list = data ?? [];
    return [
      { title: "In progress", data: list.filter((d) => isActiveStatus(d.status)) },
      { title: "History", data: list.filter((d) => !isActiveStatus(d.status)) },
    ].filter((section) => section.data.length > 0);
  }, [data]);

  const earnings = useMemo(() => computeEarnings(data ?? []), [data]);
  const showError = error !== null && data === undefined;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Your deliveries</Text>
      </View>

      {isLoading ? (
        <View style={styles.skeletons}>
          <Skeleton height={170} radius={16} />
          <Skeleton height={90} radius={16} />
          <Skeleton height={90} radius={16} />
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
          keyExtractor={(item) => String(item.id)}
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
          ListHeaderComponent={<EarningsSummary {...earnings} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No deliveries yet</Text>
              <Text style={styles.emptyText}>
                Accept an order from the Orders tab to start earning.
              </Text>
            </View>
          }
          renderSectionHeader={({ section }) => (
            <Text style={styles.section}>{section.title}</Text>
          )}
          renderItem={({ item, section }) => (
            <DeliveryRow
              delivery={item}
              active={section.title === "In progress"}
              onPress={() => router.push(`/delivery/${item.id}`)}
            />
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
  skeletons: { padding: 20, gap: 12 },
  list: { padding: 20, paddingTop: 8, flexGrow: 1 },
  separator: { height: 12 },
  section: { fontSize: 18, fontWeight: "700", color: colors.text, marginTop: 8, marginBottom: 10 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  action: { width: 160 },
  empty: { alignItems: "center", paddingTop: 30, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.text, textAlign: "center" },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: "center" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 4,
  },
  cardActive: { borderColor: colors.primary },
  pressed: { opacity: 0.85 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  name: { flex: 1, fontSize: 17, fontWeight: "700", color: colors.text },
  fee: { fontSize: 16, fontWeight: "700", color: "#047857" },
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