import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import QuantityStepper from "./QuantityStepper";
import { formatPrice } from "../lib/formats";
import { colors } from "../theme";
import type { Dish } from "../types";

export default function DishRow({
  dish,
  quantity,
  disabled,
  onAdd,
  onDecrease,
}: {
  dish: Dish;
  quantity: number;
  disabled: boolean;
  onAdd: () => void;
  onDecrease: () => void;
}) {
  return (
    <View style={styles.row}>
      {dish.image ? (
        <Image source={{ uri: dish.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Ionicons name="restaurant-outline" size={26} color={colors.muted} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {dish.name}
        </Text>
        {dish.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {dish.description}
          </Text>
        ) : null}
        <Text style={styles.price}>{formatPrice(dish.price)}</Text>
      </View>

      <View style={styles.action}>
        {quantity === 0 ? (
          <Pressable
            onPress={onAdd}
            disabled={disabled}
            hitSlop={8}
            style={[styles.addButton, disabled && styles.dimmed]}
          >
            <Ionicons name="add" size={22} color="#ffffff" />
          </Pressable>
        ) : (
          <QuantityStepper
            quantity={quantity}
            onIncrease={onAdd}
            onDecrease={onDecrease}
            disabled={disabled}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  image: { width: 72, height: 72, borderRadius: 12, backgroundColor: "#f1f5f9" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "600", color: colors.text },
  description: { fontSize: 13, color: colors.muted },
  price: { fontSize: 15, fontWeight: "700", color: colors.text, marginTop: 2 },
  action: { alignItems: "flex-end" },
  addButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  dimmed: { opacity: 0.4 },
});