import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";

export default function TopBar({ title }: { title: string }) {
  const router = useRouter();

  return (
    <View style={styles.bar}>
      <Pressable onPress={() => router.back()} hitSlop={10} style={styles.side}>
        <Ionicons name="chevron-back" size={26} color={colors.text} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8 },
  side: { width: 40, alignItems: "flex-start" },
  title: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "700", color: colors.text },
});