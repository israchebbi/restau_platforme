import { StyleSheet, Text, View } from "react-native";
import { formatPrice } from "../lib/formats";
import { colors } from "../theme";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export default function EarningsSummary({
  today,
  todayCount,
  total,
  count,
  cash,
}: {
  today: number;
  todayCount: number;
  total: number;
  count: number;
  cash: number;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Earnings</Text>

      <View style={styles.row}>
        <Stat
          label="Today"
          value={formatPrice(today)}
          hint={`${todayCount} ${todayCount === 1 ? "delivery" : "deliveries"}`}
        />
        <Stat
          label="Total"
          value={formatPrice(total)}
          hint={`${count} ${count === 1 ? "delivery" : "deliveries"}`}
        />
      </View>

      <View style={styles.cash}>
        <Text style={styles.cashLabel}>Cash collected from customers</Text>
        <Text style={styles.cashValue}>{formatPrice(cash)}</Text>
      </View>

      <Text style={styles.note}>
        Earnings are the delivery fees of your completed deliveries.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: "700", color: colors.text },
  row: { flexDirection: "row", gap: 12 },
  stat: { flex: 1, backgroundColor: "#ecfdf5", borderRadius: 12, padding: 12, gap: 2 },
  label: { fontSize: 13, color: colors.muted },
  value: { fontSize: 22, fontWeight: "700", color: "#047857" },
  hint: { fontSize: 12, color: colors.muted },
  cash: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cashLabel: { fontSize: 14, color: colors.muted, flex: 1 },
  cashValue: { fontSize: 15, fontWeight: "700", color: colors.text },
  note: { fontSize: 12, color: colors.muted },
});