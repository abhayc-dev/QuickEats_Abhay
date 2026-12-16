import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert, Switch } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, apiErrorMessage } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";
import type { Shop } from "../../types";

export default function ShopTab() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuthStore();
  const queryClient = useQueryClient();

  const shopQuery = useQuery({
    queryKey: ["myShop"],
    queryFn: async () => (await api.get<Shop>("/shop/get-my")).data,
  });

  const toggleMutation = useMutation({
    mutationFn: async () => (await api.patch("/shop/toggle-status")).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["myShop"] }),
    onError: (error) => Alert.alert("Couldn't update status", apiErrorMessage(error)),
  });

  const onSignOut = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/sign-in");
        },
      },
    ]);
  };

  if (shopQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const shop = shopQuery.data;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>My Shop</Text>
      </View>

      {shop && (
        <>
          <View style={styles.bannerWrap}>
            <Image source={{ uri: shop.image }} style={styles.banner} contentFit="cover" />
          </View>
          <View style={styles.card}>
            <Text style={styles.shopName}>{shop.name}</Text>
            <Text style={styles.shopAddress}>
              {shop.address}, {shop.city}, {shop.state}
            </Text>

            <View style={styles.statusRow}>
              <View>
                <Text style={styles.statusLabel}>Accepting orders</Text>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: shop.isOpen ? colors.successLight : colors.dangerLight },
                  ]}
                >
                  <Text style={[styles.statusValue, { color: shop.isOpen ? colors.success : colors.danger }]}>
                    {shop.isOpen ? "Open" : "Closed"}
                  </Text>
                </View>
              </View>
              <Switch
                value={shop.isOpen}
                onValueChange={() => toggleMutation.mutate()}
                disabled={toggleMutation.isPending}
                trackColor={{ false: colors.border, true: "#B7E4C7" }}
                thumbColor={shop.isOpen ? colors.success : "#fff"}
              />
            </View>
          </View>

          <Pressable style={styles.menuRow} onPress={() => router.push("/shop-setup")}>
            <Text style={styles.menuRowText}>Edit shop details</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </>
      )}

      <View style={styles.card}>
        <Text style={styles.ownerLabel}>Signed in as</Text>
        <Text style={styles.ownerName}>{user?.fullName}</Text>
        <Text style={styles.ownerEmail}>{user?.email}</Text>
      </View>

      <Pressable style={styles.signOutButton} onPress={onSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md + 2,
    backgroundColor: colors.card,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    ...shadow.sm,
  },
  headerTitle: { ...typography.h1, color: colors.text },
  bannerWrap: { marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: radius.xl, overflow: "hidden", ...shadow.md },
  banner: { width: "100%", height: 150, backgroundColor: colors.border },
  card: {
    margin: spacing.lg,
    marginBottom: 0,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.sm,
  },
  shopName: { ...typography.h2, fontSize: 18, color: colors.text },
  shopAddress: { fontSize: 13, color: colors.muted, marginTop: spacing.xs },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusLabel: { fontSize: 13, color: colors.muted, marginBottom: spacing.xs + 2 },
  statusPill: { alignSelf: "flex-start", borderRadius: radius.pill, paddingHorizontal: spacing.sm + 2, paddingVertical: 3 },
  statusValue: { fontSize: 14, fontWeight: "800" },
  menuRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 3,
    borderRadius: radius.lg,
    ...shadow.sm,
  },
  menuRowText: { fontSize: 15, fontWeight: "600", color: colors.text },
  chevron: { fontSize: 20, color: colors.muted },
  ownerLabel: { fontSize: 12, color: colors.muted },
  ownerName: { fontSize: 16, fontWeight: "700", color: colors.text, marginTop: spacing.xs / 2 },
  ownerEmail: { fontSize: 13, color: colors.muted, marginTop: spacing.xs / 2 },
  signOutButton: {
    margin: spacing.lg,
    backgroundColor: colors.dangerLight,
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 2,
    alignItems: "center",
  },
  signOutText: { color: colors.danger, fontWeight: "700" },
});
