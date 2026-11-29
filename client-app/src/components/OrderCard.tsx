import { Pressable, StyleSheet, Text, View } from "react-native";
import StatusBadge from "./StatusBadge";
import { formatDateTime, formatPrice } from "../lib/formats";
import { colors } from "../theme";
import type { Order } from "../types";

export default function OrderCard({
  order,
  onPress,
}: {
  order: Order;
  onPress: () => void;
}) {
  const summary = order.items
    .map((item) => `${item.quantity} × ${item.dish.name}`)
    .join(", ");

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={1}>
          {order.restaurant.name}
        </Text>
        <Text style={styles.total}>{formatPrice(order.total)}</Text>
      </View>
      <Text style={styles.meta}>
        #{order.id} · {formatDateTime(order.createdAt)}
      </Text>
      <Text style={styles.items} numberOfLines={2}>
        {summary}
      </Text>
      <StatusBadge status={order.status} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
  },
  pressed: { opacity: 0.85 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  name: { flex: 1, fontSize: 17, fontWeight: "700", color: colors.text },
  total: { fontSize: 16, fontWeight: "700", color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
  items: { fontSize: 14, color: colors.text },
});