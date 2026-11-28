import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Button from "../../components/Button";
import QuantityStepper from "../../components/QuantityStepper";
import { DELIVERY_FEE } from "../../config";
import { formatPrice } from "../../lib/formats";
import { cartSubtotal, useCartStore } from "../../store/cart";
import { colors } from "../../theme";

export default function Cart() {
  const router = useRouter();
  const restaurantName = useCartStore((state) => state.restaurantName);
  const lines = useCartStore((state) => state.lines);
  const subtotal = useCartStore(cartSubtotal);
  const increase = useCartStore((state) => state.increase);
  const decrease = useCartStore((state) => state.decrease);
  const clear = useCartStore((state) => state.clear);

  const total = subtotal + DELIVERY_FEE;

  function confirmClear() {
    Alert.alert("Empty the cart?", "All the dishes will be removed.", [
      { text: "Cancel", style: "cancel" },
      { text: "Empty", style: "destructive", onPress: clear },
    ]);
  }

  const topBar = (
    <View style={styles.topBar}>
      <Pressable onPress={() => router.back()} hitSlop={10} style={styles.side}>
        <Ionicons name="chevron-back" size={26} color={colors.text} />
      </Pressable>
      <Text style={styles.topTitle}>Your cart</Text>
      <View style={[styles.side, styles.sideRight]}>
        {lines.length > 0 && (
          <Pressable onPress={confirmClear} hitSlop={10}>
            <Text style={styles.clear}>Empty</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  if (lines.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        {topBar}
        <View style={styles.center}>
          <Ionicons name="cart-outline" size={56} color={colors.muted} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Add dishes from a restaurant menu.</Text>
          <View style={styles.action}>
            <Button title="Browse restaurants" onPress={() => router.replace("/home")} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {topBar}

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.from}>Order from {restaurantName}</Text>

        {lines.map((line) => (
          <View key={line.dish.id} style={styles.line}>
            <View style={styles.lineInfo}>
              <Text style={styles.lineName} numberOfLines={2}>
                {line.dish.name}
              </Text>
              <Text style={styles.linePrice}>
                {formatPrice(line.dish.price)} each
              </Text>
            </View>
            <View style={styles.lineRight}>
              <QuantityStepper
                quantity={line.quantity}
                onIncrease={() => increase(line.dish.id)}
                onDecrease={() => decrease(line.dish.id)}
              />
              <Text style={styles.lineTotal}>
                {formatPrice(line.dish.price * line.quantity)}
              </Text>
            </View>
          </View>
        ))}

        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery fee</Text>
            <Text style={styles.summaryValue}>{formatPrice(DELIVERY_FEE)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={`Continue · ${formatPrice(total)}`}
          onPress={() =>
            Alert.alert("Checkout", "The checkout screen comes in the next step.")
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8 },
  side: { width: 60, alignItems: "flex-start" },
  sideRight: { alignItems: "flex-end" },
  topTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "700", color: colors.text },
  clear: { color: colors.danger, fontWeight: "600", fontSize: 15 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: "700", color: colors.text, marginTop: 8 },
  emptyText: { fontSize: 15, color: colors.muted },
  action: { width: 220, marginTop: 16 },
  content: { padding: 20, gap: 4 },
  from: { fontSize: 15, color: colors.muted, marginBottom: 8 },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lineInfo: { flex: 1, gap: 2 },
  lineName: { fontSize: 16, fontWeight: "600", color: colors.text },
  linePrice: { fontSize: 13, color: colors.muted },
  lineRight: { alignItems: "flex-end", gap: 6 },
  lineTotal: { fontSize: 15, fontWeight: "700", color: colors.text },
  summary: { marginTop: 20, gap: 10 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryLabel: { fontSize: 15, color: colors.muted },
  summaryValue: { fontSize: 15, color: colors.text },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  totalLabel: { fontSize: 18, fontWeight: "700", color: colors.text },
  totalValue: { fontSize: 18, fontWeight: "700", color: colors.text },
  footer: { padding: 20, paddingTop: 8 },
});