import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Button from "../../components/Button";
import TextField from "../../components/TextField";
import TopBar from "../../components/TopBar";
import { api, getErrorMessage } from "../../api/client";
import { colors } from "../../theme";

export default function ChangePassword() {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!current) {
      setError("Enter your current password");
      return;
    }
    if (next.length < 6) {
      setError("The new password needs at least 6 characters");
      return;
    }
    if (next !== confirm) {
      setError("The new passwords do not match");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await api.patch("/api/auth/password", {
        currentPassword: current,
        newPassword: next,
      });
      Alert.alert("Password updated", "Use your new password next time you sign in.");
      router.back();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Change password" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {error !== "" && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TextField label="Current password" value={current} onChangeText={setCurrent} secure autoCapitalize="none" />
          <TextField label="New password" value={next} onChangeText={setNext} secure autoCapitalize="none" />
          <TextField label="Confirm new password" value={confirm} onChangeText={setConfirm} secure autoCapitalize="none" />

          <Button title="Update password" onPress={handleSave} loading={loading} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 20, gap: 16 },
  errorBox: { backgroundColor: colors.dangerBg, borderRadius: 12, padding: 12 },
  errorText: { color: colors.danger, fontSize: 14 },
});