import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Restaurant } from "../types";
import { colors } from "../theme";

export default function RestaurantCard({
  restaurant,
  onPress,
}: {
  restaurant: Restaurant;
  onPress: () => void;
}) {
  // Older API responses may not have the field yet: treat it as open
  const open = restaurant.isOpen !== false;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
        !open && styles.closed,
      ]}
    >
      {restaurant.logo ? (
        <Image source={{ uri: restaurant.logo }} style={styles.logo} />
      ) : (
        <View style={[styles.logo, styles.placeholder]}>
          <Text style={styles.initial}>
            {restaurant.name.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}

      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={styles.name} numberOfLines={1}>
            {restaurant.name}
          </Text>
          <View
            style={[styles.badge, open ? styles.badgeOpen : styles.badgeClosed]}
          >
            <Text
              style={[
                styles.badgeText,
                open ? styles.badgeTextOpen : styles.badgeTextClosed,
              ]}
            >
              {open ? "Open" : "Closed"}
            </Text>
          </View>
        </View>

        <Text style={styles.meta} numberOfLines={1}>
          {restaurant.cuisine}
          {restaurant.openingHours ? ` · ${restaurant.openingHours}` : ""}
        </Text>
        <Text style={styles.address} numberOfLines={1}>
          {restaurant.address}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  pressed: { opacity: 0.85 },
  closed: { opacity: 0.6 },
  logo: { width: 76, height: 76, borderRadius: 14, backgroundColor: "#f1f5f9" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  initial: { fontSize: 28, fontWeight: "700", color: colors.primary },
  info: { flex: 1, justifyContent: "center", gap: 3 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { flex: 1, fontSize: 17, fontWeight: "700", color: colors.text },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeOpen: { backgroundColor: "#dcfce7" },
  badgeClosed: { backgroundColor: "#e2e8f0" },
  badgeText: { fontSize: 12, fontWeight: "600" },
  badgeTextOpen: { color: "#15803d" },
  badgeTextClosed: { color: colors.muted },
  meta: { fontSize: 14, color: colors.muted },
  address: { fontSize: 13, color: colors.muted },
});