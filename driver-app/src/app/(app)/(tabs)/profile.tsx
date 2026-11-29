import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "../../../components/Button";
import { useDriverProfile } from "../../../hooks/useDriverProfile";
import { useAuthStore } from "../../../store/auth";
import { colors } from "../../../theme";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { data: driver } = useDriverProfile();

  function confirmLogout() {
    Alert.alert("Sign out", "Do you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => void logout() },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Approved driver</Text>
          </View>
        </View>

        <View style={styles.card}>
          <InfoRow label="Email" value={user?.email ?? "—"} />
          <View style={styles.divider} />
          <InfoRow label="Phone" value={user?.phone ?? "—"} />
          <View style={styles.divider} />
          <InfoRow label="Vehicle" value={driver?.vehicle ?? "—"} />
        </View>

        <Button title="Sign out" variant="outline" onPress={confirmLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 20 },
  header: { alignItems: "center", gap: 6, paddingTop: 12 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  avatarText: { fontSize: 36, fontWeight: "700", color: "#ffffff" },
  name: { fontSize: 22, fontWeight: "700", color: colors.text },
  badge: { backgroundColor: "#d1fae5", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  badgeText: { color: "#047857", fontSize: 13, fontWeight: "600" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoRow: { flexDirection: "row", justifyContent: "space-between", padding: 16, gap: 12 },
  infoLabel: { fontSize: 15, color: colors.muted },
  infoValue: { fontSize: 15, color: colors.text, flexShrink: 1, textAlign: "right" },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 16 },
});