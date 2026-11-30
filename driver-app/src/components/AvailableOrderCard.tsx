import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Button from "./Button";
import { formatDateTime, formatPrice } from "../lib/formats";
import { formatDistance } from "../lib/geo";
import { colors } from "../theme";
import type { AvailableOrder } from "../types";

export default function AvailableOrderCard({
  order,
  distance,
  accepting = false,
  onAccept,
}: {
  order: AvailableOrder;
  distance: number | null;
  accepting?: boolean;
  onAccept: () => void;
}) {
  const cash = order.paymentMode === "CASH";

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={1}>
          {order.restaurant.name}
        </Text>
        {distance !== null && (
          <Text style={styles.distance}>{formatDistance(distance)}</Text>
        )}
      </View>

      <View style={styles.line}>
        <Ionicons name="location-outline" size={16} color={colors.muted} />
        <Text style={styles.address} numberOfLines={2}>
          {order.restaurant.address}
        </Text>
      </View>

      <Text style={styles.meta}>
        Order #{order.id} · {formatDateTime(order.createdAt)}
      </Text>

      <View style={styles.chips}>
        <View style={[styles.chip, styles.chipGreen]}>
          <Text style={styles.chipGreenText}>
            Delivery fee {formatPrice(order.deliveryFee)}
          </Text>
        </View>
        <View style={[styles.chip, cash ? styles.chipAmber : styles.chipSlate]}>
          <Text style={cash ? styles.chipAmberText : styles.chipSlateText}>
            {cash ? `Collect ${formatPrice(order.total)}` : "Paid online"}
          </Text>
        </View>
      </View>

      <Button title="Accept order" onPress={onAccept} loading={accepting} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  name: { flex: 1, fontSize: 18, fontWeight: "700", color: colors.text },
  distance: { fontSize: 14, fontWeight: "700", color: colors.primary },
  line: { flexDirection: "row", alignItems: "center", gap: 6 },
  address: { flex: 1, fontSize: 14, color: colors.muted },
  meta: { fontSize: 13, color: colors.muted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 4 },
  chip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  chipGreen: { backgroundColor: "#d1fae5" },
  chipGreenText: { color: "#047857", fontSize: 13, fontWeight: "600" },
  chipAmber: { backgroundColor: "#fef3c7" },
  chipAmberText: { color: "#92400e", fontSize: 13, fontWeight: "600" },
  chipSlate: { backgroundColor: "#e2e8f0" },
  chipSlateText: { color: colors.muted, fontSize: 13, fontWeight: "600" },
});