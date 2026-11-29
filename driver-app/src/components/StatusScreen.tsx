import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Button from "./Button";
import { colors } from "../theme";

export default function StatusScreen({
  icon,
  tint,
  title,
  text,
  refreshing,
  onRefresh,
  onSignOut,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  tint: string;
  title: string;
  text: string;
  refreshing: boolean;
  onRefresh: () => void;
  onSignOut: () => void;
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={[styles.iconBox, { backgroundColor: `${tint}22` }]}>
          <Ionicons name={icon} size={44} color={tint} />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>{text}</Text>

        <View style={styles.actions}>
          <Button title="Check again" onPress={onRefresh} loading={refreshing} />
          <Button title="Sign out" variant="outline" onPress={onSignOut} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 10 },
  iconBox: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, textAlign: "center" },
  text: { fontSize: 15, color: colors.muted, textAlign: "center", lineHeight: 22 },
  actions: { alignSelf: "stretch", gap: 12, marginTop: 24 },
});