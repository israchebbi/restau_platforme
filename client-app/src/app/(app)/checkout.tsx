import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Button from "../../components/Button";
import TextField from "../../components/TextField";
import { api, getErrorMessage } from "../../api/client";
import { DEFAULT_MAP_CENTER, DELIVERY_FEE } from "../../config";
import { formatPrice } from "../../lib/formats";
import { cartCount, cartSubtotal, useCartStore } from "../../store/cart";
import { useAuthStore } from "../../store/auth";
import { colors } from "../../theme";
import type { PaymentMode, PlacedOrder } from "../../types";

interface Coords {
  latitude: number;
  longitude: number;
}

const PAYMENT_OPTIONS: {
  value: PaymentMode;
  title: string;
  subtitle: string;
  icon: "cash-outline" | "card-outline";
}[] = [
  {
    value: "CASH",
    title: "Cash on delivery",
    subtitle: "Pay the driver when your order arrives",
    icon: "cash-outline",
  },
  {
    value: "ONLINE",
    title: "Pay online",
    subtitle: "Demo mode: no real payment is made",
    icon: "card-outline",
  },
];

export default function Checkout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const restaurantId = useCartStore((state) => state.restaurantId);
  const restaurantName = useCartStore((state) => state.restaurantName);
  const lines = useCartStore((state) => state.lines);
  const count = useCartStore(cartCount);
  const subtotal = useCartStore(cartSubtotal);
  const clear = useCartStore((state) => state.clear);

  const addressTouched = useRef(false);

  const [coords, setCoords] = useState<Coords | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [payment, setPayment] = useState<PaymentMode>("CASH");
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);

  const total = subtotal + DELIVERY_FEE;

  // Stores the position, and fills the address unless the user already typed one
  const applyCoords = useCallback(async (next: Coords) => {
    setCoords(next);
    if (addressTouched.current) return;

    try {
      const [place] = await Location.reverseGeocodeAsync(next);
      if (place) {
        const text = [place.street ?? place.name, place.city ?? place.subregion]
          .filter(Boolean)
          .join(", ");
        if (text && !addressTouched.current) setAddress(text);
      }
    } catch {
      // the user can type the address
    }
  }, []);

  // Runs only when the user taps the button (no automatic permission request)
  const locate = useCallback(async () => {
    setLocating(true);
    setLocationError("");
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError(
          "Location permission denied. Allow it in the phone settings, then try again."
        );
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      await applyCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch {
      setLocationError("We could not get your position. Check that the GPS is on.");
    } finally {
      setLocating(false);
    }
  }, [applyCoords]);

  const placeOrder = useMutation({
    mutationFn: async (payload: {
      restaurantId: number;
      items: { dishId: number; quantity: number }[];
      paymentMode: PaymentMode;
      address: string;
      latitude: number;
      longitude: number;
      phone: string;
    }) => (await api.post<PlacedOrder>("/api/orders", payload)).data,
  });

  function validate(): string {
    if (!coords) return "Tap “Use my current location” so the driver can find you";
    if (address.trim().length < 3) return "Enter your delivery address";
    if (phone.trim().length < 8) return "Enter a phone number the driver can call";
    return "";
  }

  function handleSubmit() {
    const problem = validate();
    if (problem || restaurantId === null || !coords) {
      setError(problem || "Your cart is empty");
      return;
    }

    setError("");
    const name = restaurantName;

    placeOrder.mutate(
      {
        restaurantId,
        items: lines.map((line) => ({
          dishId: line.dish.id,
          quantity: line.quantity,
        })),
        paymentMode: payment,
        address: address.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
        phone: phone.trim(),
      },
      {
        onSuccess: (order) => {
          setPlaced(true);
          clear();
          void queryClient.invalidateQueries({ queryKey: ["orders"] });
          router.replace("/orders");
          Alert.alert("Order placed", `Your order #${order.id} was sent to ${name}.`);
        },
        onError: (err) => setError(getErrorMessage(err)),
      }
    );
  }

  // Nothing to order: go back to the cart (unless the order was just placed)
  if (lines.length === 0 && !placed) {
    return <Redirect href="/cart" />;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.side}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Checkout</Text>
        <View style={styles.side} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {error !== "" && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Text style={styles.section}>Delivery location</Text>

          <View style={[styles.locationCard, coords !== null && styles.locationCardOk]}>
            <Ionicons
              name={coords ? "location" : "location-outline"}
              size={28}
              color={coords ? colors.primary : colors.muted}
            />
            <View style={styles.locationInfo}>
              <Text style={styles.locationTitle}>
                {coords ? "Location captured" : "Location needed"}
              </Text>
              <Text style={styles.hint}>
                {coords
                  ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
                  : "The driver needs it to find you."}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => void locate()}
            disabled={locating}
            style={styles.locate}
          >
            {locating ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="locate-outline" size={18} color={colors.primary} />
            )}
            <Text style={styles.locateText}>
              {locating
                ? "Locating…"
                : coords
                ? "Update my location"
                : "Use my current location"}
            </Text>
          </Pressable>

          {locationError !== "" && (
            <>
              <Text style={styles.hintError}>{locationError}</Text>
              <Pressable onPress={() => void applyCoords(DEFAULT_MAP_CENTER)}>
                <Text style={styles.demoLink}>
                  Use a demo location instead (Tozeur centre)
                </Text>
              </Pressable>
            </>
          )}

          <TextField
            label="Address or landmark (helps the driver find you)"
            value={address}
            onChangeText={(text) => {
              addressTouched.current = true;
              setAddress(text);
            }}
            autoComplete="street-address"
          />
          <TextField
            label="Phone number (the driver may call you)"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
          />

          <Text style={styles.section}>Payment</Text>
          {PAYMENT_OPTIONS.map((option) => {
            const selected = payment === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setPayment(option.value)}
                style={[styles.option, selected && styles.optionSelected]}
              >
                <Ionicons
                  name={option.icon}
                  size={24}
                  color={selected ? colors.primary : colors.muted}
                />
                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                </View>
                <Ionicons
                  name={selected ? "radio-button-on" : "radio-button-off"}
                  size={22}
                  color={selected ? colors.primary : colors.muted}
                />
              </Pressable>
            );
          })}

          <Text style={styles.section}>Summary</Text>
          <View style={styles.summary}>
            <Text style={styles.from}>
              {restaurantName} · {count} {count === 1 ? "item" : "items"}
            </Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery fee</Text>
              <Text style={styles.summaryValue}>{formatPrice(DELIVERY_FEE)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatPrice(total)}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title={`Place order · ${formatPrice(total)}`}
            onPress={handleSubmit}
            loading={placeOrder.isPending}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8 },
  side: { width: 40, alignItems: "flex-start" },
  topTitle: { flex: 1, textAlign: "center", fontSize: 18, fontWeight: "700", color: colors.text },
  content: { padding: 20, gap: 12 },
  errorBox: { backgroundColor: colors.dangerBg, borderRadius: 12, padding: 12 },
  errorText: { color: colors.danger, fontSize: 14 },
  section: { fontSize: 18, fontWeight: "700", color: colors.text, marginTop: 8 },
  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  locationCardOk: { borderColor: colors.primary, backgroundColor: "#fff7ed" },
  locationInfo: { flex: 1, gap: 2 },
  locationTitle: { fontSize: 16, fontWeight: "600", color: colors.text },
  locate: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start" },
  locateText: { color: colors.primary, fontWeight: "600", fontSize: 15 },
  hint: { fontSize: 13, color: colors.muted },
  hintError: { fontSize: 13, color: colors.danger },
  demoLink: { fontSize: 13, color: colors.primary, fontWeight: "600" },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: "#fff7ed" },
  optionInfo: { flex: 1, gap: 2 },
  optionTitle: { fontSize: 16, fontWeight: "600", color: colors.text },
  optionSubtitle: { fontSize: 13, color: colors.muted },
  summary: { gap: 10 },
  from: { fontSize: 15, color: colors.muted },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryLabel: { fontSize: 15, color: colors.muted },
  summaryValue: { fontSize: 15, color: colors.text },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  totalLabel: { fontSize: 18, fontWeight: "700", color: colors.text },
  totalValue: { fontSize: 18, fontWeight: "700", color: colors.text },
  footer: { padding: 20, paddingTop: 8 },
});