import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import TopBar from "../../components/TopBar";
import { colors } from "../../theme";

export default function About() {
  const version = Constants.expoConfig?.version ?? "1.0.0";

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="About" />
      <View style={styles.content}>
        <Text style={styles.brand}>Restaurant Platform</Text>
        <Text style={styles.version}>Version {version}</Text>

        <Text style={styles.text}>
          Order food from restaurants near you and follow your delivery live,
          from the kitchen to your door.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>How it works</Text>
          <Text style={styles.text}>1. Choose a restaurant and add dishes to your cart.</Text>
          <Text style={styles.text}>2. Share your location and pay by cash or online.</Text>
          <Text style={styles.text}>3. Track your order until it arrives.</Text>
        </View>

        <Text style={styles.footer}>A university project: client application.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 12, alignItems: "center" },
  brand: { fontSize: 26, fontWeight: "700", color: colors.primary, marginTop: 16 },
  version: { fontSize: 14, color: colors.muted },
  text: { fontSize: 15, color: colors.text, textAlign: "center", lineHeight: 22 },
  card: {
    alignSelf: "stretch",
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 6,
    marginTop: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: "700", color: colors.text, textAlign: "center" },
  footer: { fontSize: 13, color: colors.muted, marginTop: 16 },
});