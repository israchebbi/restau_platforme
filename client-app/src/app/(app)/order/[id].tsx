import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Button from "../../../components/Button";
import OrderTimeline from "../../../components/OrderTimeLine";
import StatusBadge from "../../../components/StatusBadge";
import { api, getErrorMessage } from "../../../api/client";
import { useOrder } from "../../../hooks/useOrders";
import { formatDateTime, formatPrice } from "../../../lib/formats";
import { isCancellable } from "../../../lib/status";
import { useLiveStore } from "../../../store/live";
import { colors } from "../../../theme";

export default function OrderPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Number(id);

  const { data: order, isLoading, isRefetching, error, refetch } = useOrder(orderId);
  const connected = useLiveStore((state) => state.connected);

  const cancel = useMutation({
    mutationFn: () => api.patch(`/api/orders/${orderId}/cancel`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err) => Alert.alert("Could not cancel", getErrorMessage(err)),
  });

  function confirmCancel() {
    Alert.alert("Cancel this order?", "The restaurant will be notified.", [
      { text: "Keep order", style: "cancel" },
      { text: "Cancel order", style: "destructive", onPress: () => cancel.mutate() },
    ]);
  }

  const topBar = (
    <View style={styles.topBar}>
      <Pressable onPress={() => router.back()} hitSlop={10} style={styles.side}>
        <Ionicons name="chevron-back" size={26} color={colors.text} />
      </Pressable>
      <Text style={styles.topTitle}>Order #{orderId}</Text>
      <View style={styles.side} />
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        {topBar}
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView style={styles.safe}>
        {topBar}
        <View style={styles.center}>
          <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
          <View style={styles.action}>
            <Button title="Try again" onPress={() => void refetch()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const subtotal = order.total - order.deliveryFee;
  const paymentLabel =
    (order.paymentMode === "CASH" ? "Cash on delivery" : "Online payment (demo)") +
    (order.payment?.status === "PAID" ? " · Paid" : "");

  return (
    <SafeAreaView style={styles.safe}>
      {topBar}

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <View style={styles.card}>
          <Text style={styles.restaurant}>{order.restaurant.name}</Text>
          <Text style={styles.meta}>
            #{order.id} · {formatDateTime(order.createdAt)}
          </Text>
          <StatusBadge status={order.status} />
        </View>

        {order.status === "CANCELLED" ? (
          <View style={styles.cancelled}>
            <Text style={styles.cancelledText}>This order was cancelled.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Order status</Text>
              <Text style={[styles.live, connected && styles.liveOn]}>
                {connected ? "● Updating live" : "○ Offline"}
              </Text>
            </View>
            <OrderTimeline status={order.status} />
          </View>
        )}

        {order.driver && (
          <View style={[styles.card, styles.driverCard]}>
            <Ionicons name="bicycle-outline" size={28} color={colors.primary} />
            <View style={styles.driverInfo}>
              <Text style={styles.cardTitle}>{order.driver.user.name}</Text>
              <Text style={styles.meta}>
                Your driver{order.driver.vehicle ? ` · ${order.driver.vehicle}` : ""}
              </Text>
            </View>
            <Pressable
              onPress={() => void Linking.openURL(`tel:${order.driver?.user.phone}`)}
              style={styles.call}
            >
              <Ionicons name="call" size={18} color="#ffffff" />
              <Text style={styles.callText}>Call</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery</Text>
          <Text style={styles.detail}>{order.address}</Text>
          <Text style={styles.meta}>{paymentLabel}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items</Text>
          {order.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={styles.itemName}>
                {item.quantity} × {item.dish.name}
              </Text>
              <Text style={styles.itemPrice}>
                {formatPrice(item.price * item.quantity)}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.itemRow}>
            <Text style={styles.meta}>Subtotal</Text>
            <Text style={styles.detail}>{formatPrice(subtotal)}</Text>
          </View>
          <View style={styles.itemRow}>
            <Text style={styles.meta}>Delivery fee</Text>
            <Text style={styles.detail}>{formatPrice(order.deliveryFee)}</Text>
          </View>
          <View style={styles.itemRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalLabel}>{formatPrice(order.total)}</Text>
          </View>
        </View>

        {isCancellable(order.status) && (
          <Button
            title="Cancel order"
            variant="outline"
            onPress={confirmCancel}
            loading={cancel.isPending}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8 },
  side: { width: 40, alignItems: "flex-start" },
  topTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "700", color: colors.text },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  action: { width: 160 },
  content: { padding: 20, gap: 14 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 8,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardTitle: { fontSize: 17, fontWeight: "700", color: colors.text },
  restaurant: { fontSize: 22, fontWeight: "700", color: colors.text },
  meta: { fontSize: 14, color: colors.muted },
  detail: { fontSize: 15, color: colors.text },
  live: { fontSize: 12, color: colors.muted },
  liveOn: { color: "#15803d" },
  cancelled: { backgroundColor: "#fee2e2", borderRadius: 16, padding: 16 },
  cancelledText: { color: "#b91c1c", fontWeight: "600", fontSize: 15 },
  driverCard: { flexDirection: "row", alignItems: "center", gap: 12 },
  driverInfo: { flex: 1, gap: 2 },
  call: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  callText: { color: "#ffffff", fontWeight: "600" },
  itemRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  itemName: { flex: 1, fontSize: 15, color: colors.text },
  itemPrice: { fontSize: 15, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  totalLabel: { fontSize: 17, fontWeight: "700", color: colors.text },
});