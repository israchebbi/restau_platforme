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
import TopBar from "../../../components/TopBar";
import { api, getErrorMessage } from "../../../api/client";
import { useDelivery } from "../../../hooks/useDeliveries";
import { formatPrice } from "../../../lib/formats";
import { STATUS_LABELS } from "../../../lib/status";
import { colors } from "../../../theme";
import type { OrderStatus } from "../../../types";

type Step = "PICKED_UP" | "DELIVERING" | "DELIVERED";

const NEXT: Partial<Record<OrderStatus, { status: Step; label: string; hint: string }>> = {
  ACCEPTED: {
    status: "PICKED_UP",
    label: "I picked up the order",
    hint: "Go to the restaurant and collect the order.",
  },
  PICKED_UP: {
    status: "DELIVERING",
    label: "I'm on my way",
    hint: "Head to the customer.",
  },
  DELIVERING: {
    status: "DELIVERED",
    label: "Order delivered",
    hint: "Hand the order to the customer.",
  },
};

function openMaps(latitude: number, longitude: number) {
  void Linking.openURL(
    `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`
  );
}

function call(phone: string) {
  void Linking.openURL(`tel:${phone}`);
}

function PillButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.pill}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text style={styles.pillText}>{label}</Text>
    </Pressable>
  );
}

export default function DeliveryPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Number(id);

  const { data: order, isLoading, isRefetching, error, refetch } = useDelivery(orderId);

  const advance = useMutation({
    mutationFn: (status: Step) =>
      api.patch(`/api/orders/${orderId}/delivery-status`, { status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["delivery", orderId] });
      void queryClient.invalidateQueries({ queryKey: ["my-deliveries"] });
    },
    onError: (err) => Alert.alert("Could not update", getErrorMessage(err)),
  });

  function handleNext() {
    if (!order) return;
    const next = NEXT[order.status];
    if (!next) return;

    // Cash orders: make sure the driver collected the money
    if (next.status === "DELIVERED" && order.paymentMode === "CASH") {
      Alert.alert("Confirm delivery", `Did you collect ${formatPrice(order.total)} in cash?`, [
        { text: "Not yet", style: "cancel" },
        { text: "Yes, delivered", onPress: () => advance.mutate("DELIVERED") },
      ]);
      return;
    }
    advance.mutate(next.status);
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <TopBar title={`Delivery #${orderId}`} />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView style={styles.safe}>
        <TopBar title={`Delivery #${orderId}`} />
        <View style={styles.center}>
          <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
          <View style={styles.action}>
            <Button title="Try again" onPress={() => void refetch()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const next = NEXT[order.status];
  const done = order.status === "DELIVERED";
  const cash = order.paymentMode === "CASH";
  const hasRestaurantPoint =
    typeof order.restaurant.latitude === "number" &&
    typeof order.restaurant.longitude === "number";

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title={`Delivery #${order.id}`} />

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
        <View style={[styles.stage, done && styles.stageDone]}>
          <Text style={[styles.stageTitle, done && styles.stageTitleDone]}>
            {done ? "Delivery completed" : STATUS_LABELS[order.status]}
          </Text>
          <Text style={[styles.stageHint, done && styles.stageHintDone]}>
            {done
              ? `Delivery fee ${formatPrice(order.deliveryFee)}. Thank you!`
              : next?.hint}
          </Text>
          {next && (
            <Button
              title={next.label}
              onPress={handleNext}
              loading={advance.isPending}
            />
          )}
          {done && (
            <Button
              title="Back to orders"
              variant="outline"
              onPress={() => router.replace("/orders")}
            />
          )}
        </View>

        <View
          style={[
            styles.payment,
            cash && !done ? styles.paymentCash : styles.paymentOk,
          ]}
        >
          <Ionicons
            name={cash ? "cash-outline" : "card-outline"}
            size={22}
            color={cash && !done ? "#92400e" : "#047857"}
          />
          <Text style={[styles.paymentText, cash && !done ? styles.paymentTextCash : styles.paymentTextOk]}>
            {cash
              ? done
                ? "Cash collected"
                : `Collect ${formatPrice(order.total)} in cash from the customer`
              : "Already paid online. Nothing to collect."}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pickup</Text>
          <Text style={styles.strong}>{order.restaurant.name}</Text>
          <Text style={styles.detail}>{order.restaurant.address}</Text>
          {hasRestaurantPoint && (
            <View style={styles.pills}>
              <PillButton
                icon="navigate-outline"
                label="Navigate"
                onPress={() => openMaps(order.restaurant.latitude, order.restaurant.longitude)}
              />
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Customer</Text>
          <Text style={styles.strong}>{order.client.name}</Text>
          <Text style={styles.detail}>{order.address}</Text>
          <Text style={styles.detail}>{order.phone}</Text>
          <View style={styles.pills}>
            <PillButton icon="call-outline" label="Call" onPress={() => call(order.phone)} />
            <PillButton
              icon="navigate-outline"
              label="Navigate"
              onPress={() => openMaps(order.latitude, order.longitude)}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items</Text>
          {order.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={styles.detail}>
                {item.quantity} × {item.dish.name}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.itemRow}>
            <Text style={styles.detail}>Order total</Text>
            <Text style={styles.strong}>{formatPrice(order.total)}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  action: { width: 160 },
  content: { padding: 20, gap: 14 },
  stage: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 16,
    gap: 10,
  },
  stageDone: { backgroundColor: "#ecfdf5" },
  stageTitle: { fontSize: 20, fontWeight: "700", color: colors.text },
  stageTitleDone: { color: "#047857" },
  stageHint: { fontSize: 14, color: colors.muted },
  stageHintDone: { color: "#047857" },
  payment: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, padding: 14 },
  paymentCash: { backgroundColor: "#fef3c7" },
  paymentOk: { backgroundColor: "#d1fae5" },
  paymentText: { flex: 1, fontSize: 15, fontWeight: "600" },
  paymentTextCash: { color: "#92400e" },
  paymentTextOk: { color: "#047857" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 6,
  },
  cardTitle: { fontSize: 13, fontWeight: "700", color: colors.muted, textTransform: "uppercase" },
  strong: { fontSize: 17, fontWeight: "700", color: colors.text },
  detail: { fontSize: 15, color: colors.text },
  pills: { flexDirection: "row", gap: 10, marginTop: 6 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillText: { color: colors.primary, fontWeight: "600", fontSize: 14 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
});