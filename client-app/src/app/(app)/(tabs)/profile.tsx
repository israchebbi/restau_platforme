import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../../store/auth";
import { colors } from "../../../theme";

type IconName = keyof typeof Ionicons.glyphMap;

function MenuRow({
  icon,
  label,
  onPress,
  danger = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={22} color={danger ? colors.danger : colors.primary} />
      <Text style={[styles.rowLabel, danger && styles.rowDanger]}>{label}</Text>
      {!danger && <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Pressable>
  );
}

export default function Profile() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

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
            <Text style={styles.avatarText}>{user?.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.detail}>{user?.email}</Text>
          <Text style={styles.detail}>{user?.phone}</Text>
        </View>

        <View style={styles.card}>
          <MenuRow
            icon="person-outline"
            label="Edit profile"
            onPress={() => router.push("/edit-profile")}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="lock-closed-outline"
            label="Change password"
            onPress={() => router.push("/change-password")}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="information-circle-outline"
            label="About"
            onPress={() => router.push("/about")}
          />
        </View>

        <View style={styles.card}>
          <MenuRow
            icon="log-out-outline"
            label="Sign out"
            onPress={confirmLogout}
            danger
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 20 },
  header: { alignItems: "center", gap: 4, paddingTop: 12 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { fontSize: 36, fontWeight: "700", color: "#ffffff" },
  name: { fontSize: 22, fontWeight: "700", color: colors.text },
  detail: { fontSize: 15, color: colors.muted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  pressed: { backgroundColor: "#f8fafc" },
  rowLabel: { flex: 1, fontSize: 16, color: colors.text },
  rowDanger: { color: colors.danger, fontWeight: "600" },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 52 },
});