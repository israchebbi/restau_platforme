import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import Button from "../../../components/Button";
import { colors } from "../../../theme";

export default function RestaurantPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>Restaurant #{id}</Text>
        <Text style={styles.note}>The menu comes in the next step.</Text>
        <View style={styles.action}>
          <Button title="Back" variant="outline" onPress={() => router.back()} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  title: { fontSize: 24, fontWeight: "700", color: colors.text },
  note: { fontSize: 15, color: colors.muted },
  action: { width: "60%", marginTop: 24 },
});