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
import { useAuthStore } from "../../store/auth";
import { colors } from "../../theme";
import type { User } from "../../types";

export default function EditProfile() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (name.trim().length < 2) {
      setError("Enter your name");
      return;
    }
    if (phone.trim().length < 8) {
      setError("Enter a valid phone number");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const { data } = await api.patch<User>("/api/auth/me", {
        name: name.trim(),
        phone: phone.trim(),
      });
      await updateUser({
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
      });
      Alert.alert("Saved", "Your profile was updated.");
      router.back();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Edit profile" />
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

          <TextField label="Full name" value={name} onChangeText={setName} autoComplete="name" />
          <TextField
            label="Phone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
          />

          <View style={styles.readonly}>
            <Text style={styles.readonlyLabel}>Email</Text>
            <Text style={styles.readonlyValue}>{user?.email}</Text>
            <Text style={styles.readonlyHint}>The email cannot be changed.</Text>
          </View>

          <Button title="Save changes" onPress={handleSave} loading={loading} />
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
  readonly: { gap: 2 },
  readonlyLabel: { fontSize: 14, fontWeight: "500", color: colors.text },
  readonlyValue: { fontSize: 16, color: colors.muted },
  readonlyHint: { fontSize: 12, color: colors.muted },
});