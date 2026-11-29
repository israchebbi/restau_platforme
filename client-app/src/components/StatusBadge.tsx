import { StyleSheet, Text, View } from "react-native";
import { STATUS_STYLES } from "../lib/status";
import type { OrderStatus } from "../types";

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.text, { color: style.fg }]}>{style.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start" },
  text: { fontSize: 12, fontWeight: "600" },
});