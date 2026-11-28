import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";

export default function QuantityStepper({
  quantity,
  onIncrease,
  onDecrease,
  disabled = false,
}: {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onDecrease} hitSlop={8} style={styles.button}>
        <Ionicons name="remove" size={18} color={colors.primary} />
      </Pressable>
      <Text style={styles.value}>{quantity}</Text>
      <Pressable
        onPress={onIncrease}
        disabled={disabled}
        hitSlop={8}
        style={[styles.button, styles.buttonPrimary, disabled && styles.dimmed]}
      >
        <Ionicons name="add" size={18} color="#ffffff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  button: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPrimary: { backgroundColor: colors.primary },
  dimmed: { opacity: 0.4 },
  value: { minWidth: 18, textAlign: "center", fontSize: 16, fontWeight: "600", color: colors.text },
});