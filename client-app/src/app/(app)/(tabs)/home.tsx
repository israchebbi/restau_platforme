import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import RestaurantCard from "../../../components/RestaurantCard";
import Button from "../../../components/Button";
import { useRestaurants } from "../../../hooks/useRestaurants";
import { getErrorMessage } from "../../../api/client";
import { useAuthStore } from "../../../store/auth";
import { colors } from "../../../theme";
import Skeleton from "../../../components/Skeleton";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { data, isLoading, isRefetching, error, refetch } = useRestaurants();

  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");

  const restaurants = useMemo(() => data ?? [], [data]);
  const cuisines = useMemo(
    () => ["All", ...Array.from(new Set(restaurants.map((r) => r.cuisine)))],
    [restaurants]
  );

  const term = search.trim().toLowerCase();
  const visible = restaurants.filter(
    (r) =>
      (cuisine === "All" || r.cuisine === cuisine) &&
      (term === "" ||
        r.name.toLowerCase().includes(term) ||
        r.cuisine.toLowerCase().includes(term))
  );

  const firstName = user?.name.split(" ")[0] ?? "";
  const showError = error !== null && data === undefined;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {firstName}</Text>
        <Text style={styles.title}>What would you like to eat?</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search restaurants or cuisines"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          returnKeyType="search"
          style={styles.search}
        />
      </View>

      {cuisines.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chips}
        >
          {cuisines.map((item) => {
            const active = item === cuisine;
            return (
              <Pressable
                key={item}
                onPress={() => setCuisine(item)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {isLoading ? (
        <View style={styles.skeletons}>
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} height={100} radius={16} />
          ))}
        </View>
      ) : showError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
          <View style={styles.retry}>
            <Button title="Try again" onPress={() => void refetch()} />
          </View>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              {restaurants.length === 0
                ? "No restaurants available yet."
                : "No restaurants match your search."}
            </Text>
          }
          renderItem={({ item }) => (
            <RestaurantCard
              restaurant={item}
              onPress={() => router.push(`/restaurant/${item.id}`)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, gap: 4 },
  greeting: { fontSize: 15, color: colors.muted },
  title: { fontSize: 26, fontWeight: "700", color: colors.text, marginBottom: 10 },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  chipsScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: 20, paddingBottom: 12, gap: 8 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.text, fontWeight: "500" },
  chipTextActive: { color: "#ffffff" },
  list: { padding: 20, paddingTop: 4, flexGrow: 1 },
  separator: { height: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
  errorText: { color: colors.danger, fontSize: 15, textAlign: "center" },
  retry: { width: 160 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40, fontSize: 15 },
  skeletons: { padding: 20, gap: 12 },
});