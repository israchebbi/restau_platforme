import { useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Button from "../../../components/Button";
import DishRow from "../../../components/DishRow";
import { getErrorMessage } from "../../../api/client";
import { useRestaurantMenu } from "../../../hooks/useRestaurantMenu";
import { cartCount, cartSubtotal, useCartStore } from "../../../store/cart";
import { formatPrice } from "../../../lib/formats";
import { colors } from "../../../theme";
import type { Dish } from "../../../types";

export default function RestaurantPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const restaurantId = Number(id);
  const { data, isLoading, error, refetch } = useRestaurantMenu(restaurantId);

  const cartRestaurantId = useCartStore((state) => state.restaurantId);
  const lines = useCartStore((state) => state.lines);
  const count = useCartStore(cartCount);
  const subtotal = useCartStore(cartSubtotal);
  const add = useCartStore((state) => state.add);
  const decrease = useCartStore((state) => state.decrease);

  const quantities = useMemo(
    () => new Map(lines.map((line) => [line.dish.id, line.quantity])),
    [lines]
  );

  const sections = useMemo(
    () =>
      (data?.categories ?? [])
        .filter((category) => category.dishes.length > 0)
        .map((category) => ({ title: category.name, data: category.dishes })),
    [data]
  );

  const closed = data ? data.isOpen === false : false;
  const cartIsHere = cartRestaurantId === restaurantId && count > 0;

  function handleAdd(dish: Dish) {
    if (!data) return;
    const restaurant = { id: data.id, name: data.name };
    const { restaurantId: currentId, restaurantName, clear } = useCartStore.getState();

    // The cart holds one restaurant only: ask before replacing it
    if (currentId !== null && currentId !== data.id) {
      Alert.alert(
        "Start a new cart?",
        `Your cart contains dishes from ${restaurantName}. Adding this dish will empty it.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Start new cart",
            style: "destructive",
            onPress: () => {
              clear();
              add(restaurant, dish);
            },
          },
        ]
      );
      return;
    }
    add(restaurant, dish);
  }

  const topBar = (
    <View style={styles.topBar}>
      <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
        <Ionicons name="chevron-back" size={26} color={colors.text} />
      </Pressable>
      <Text style={styles.topTitle} numberOfLines={1}>
        {data?.name ?? "Menu"}
      </Text>
      <View style={styles.back} />
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        {topBar}
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView style={styles.safe}>
        {topBar}
        <View style={styles.center}>
          <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
          <View style={styles.retry}>
            <Button title="Try again" onPress={() => void refetch()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {topBar}

      <SectionList
        sections={sections}
        keyExtractor={(dish) => String(dish.id)}
        stickySectionHeadersEnabled
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.info}>
            <View style={styles.infoRow}>
              <Text style={styles.meta}>
                {data.cuisine}
                {data.openingHours ? ` · ${data.openingHours}` : ""}
              </Text>
              <View style={[styles.badge, closed ? styles.badgeClosed : styles.badgeOpen]}>
                <Text
                  style={[
                    styles.badgeText,
                    closed ? styles.badgeTextClosed : styles.badgeTextOpen,
                  ]}
                >
                  {closed ? "Closed" : "Open"}
                </Text>
              </View>
            </View>
            <Text style={styles.address}>{data.address}</Text>
            {closed && (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>
                  This restaurant is currently closed. You can browse the menu, but you
                  cannot order.
                </Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            This restaurant has not published its menu yet.
          </Text>
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <DishRow
            dish={item}
            quantity={cartRestaurantId === restaurantId ? quantities.get(item.id) ?? 0 : 0}
            disabled={closed}
            onAdd={() => handleAdd(item)}
            onDecrease={() => decrease(item.id)}
          />
        )}
      />

      {cartIsHere && (
        <Pressable style={styles.cartBar} onPress={() => router.push("/cart")}>
          <View style={styles.cartCount}>
            <Text style={styles.cartCountText}>{count}</Text>
          </View>
          <Text style={styles.cartLabel}>View cart</Text>
          <Text style={styles.cartTotal}>{formatPrice(subtotal)}</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  back: { width: 40, alignItems: "flex-start" },
  topTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  retry: { width: 160 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  info: { paddingVertical: 8, gap: 6 },
  infoRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  meta: { flex: 1, fontSize: 15, color: colors.muted },
  address: { fontSize: 13, color: colors.muted },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  badgeOpen: { backgroundColor: "#dcfce7" },
  badgeClosed: { backgroundColor: "#e2e8f0" },
  badgeText: { fontSize: 12, fontWeight: "600" },
  badgeTextOpen: { color: "#15803d" },
  badgeTextClosed: { color: colors.muted },
  banner: { backgroundColor: "#fef3c7", borderRadius: 12, padding: 12, marginTop: 4 },
  bannerText: { color: "#92400e", fontSize: 14 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40, fontSize: 15 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    backgroundColor: colors.background,
    paddingTop: 16,
    paddingBottom: 4,
  },
  cartBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cartCount: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  cartCountText: { color: colors.primary, fontWeight: "700" },
  cartLabel: { flex: 1, color: "#ffffff", fontSize: 16, fontWeight: "600" },
  cartTotal: { color: "#ffffff", fontSize: 16, fontWeight: "700" },
});