import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TIMELINE } from "../lib/status";
import { colors } from "../theme";
import type { OrderStatus } from "../types";

export default function OrderTimeline({ status }: { status: OrderStatus }) {
  const current = TIMELINE.findIndex((step) => step.status === status);

  return (
    <View>
      {TIMELINE.map((step, index) => {
        const finished = status === "DELIVERED" || index < current;
        const active = index === current && status !== "DELIVERED";
        const last = index === TIMELINE.length - 1;

        return (
          <View key={step.status} style={styles.row}>
            <View style={styles.track}>
              <View
                style={[
                  styles.dot,
                  finished && styles.dotDone,
                  active && styles.dotActive,
                ]}
              >
                {finished && <Ionicons name="checkmark" size={14} color="#ffffff" />}
                {active && <View style={styles.dotInner} />}
              </View>
              {!last && (
                <View style={[styles.line, finished && styles.lineDone]} />
              )}
            </View>
            <Text
              style={[
                styles.label,
                active && styles.labelActive,
                !finished && !active && styles.labelFuture,
              ]}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 14, minHeight: 44 },
  track: { alignItems: "center", width: 24 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  dotActive: { borderColor: colors.primary },
  dotInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  lineDone: { backgroundColor: colors.primary },
  label: { flex: 1, fontSize: 15, color: colors.text, paddingTop: 2 },
  labelActive: { fontWeight: "700" },
  labelFuture: { color: colors.muted },
});