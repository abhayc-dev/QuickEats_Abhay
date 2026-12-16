import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";
import type { Order, Shop } from "../../types";

const STATUS_LABEL: Record<string, string> = {
  pending: "Order placed",
  preparing: "Preparing",
  "out of delivery": "Out for delivery",
  delivered: "Delivered",
};

const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  pending: { bg: colors.warningLight, fg: colors.warning },
  preparing: { bg: colors.warningLight, fg: colors.warning },
  "out of delivery": { bg: colors.primaryLight, fg: colors.primaryDark },
  delivered: { bg: colors.successLight, fg: colors.success },
};

export default function Orders() {
  const user = useAuthStore((s) => s.user);
  const ordersQuery = useQuery({
    queryKey: ["myOrders"],
    queryFn: async () => (await api.get<Order[]>("/order/my-orders")).data,
    // Only ever fetch this as a "user" role — the root layout's auto-sign-out
    // guard clears a wrong-role session, but that runs in an effect *after*
    // this render, so it can't stop a bad response from being requested (or
    // an already-cached one from being shown) on this exact render.
    enabled: !!user && user.role === "user",
  });

  // The backend returns a differently-shaped response for non-"user" roles
  // (shopOrders is a single object instead of an array — see
  // backend/controllers/order.controllers.js getMyOrders). Filtering these
  // out here means a stale cache entry or a render that beats the
  // auto-sign-out effect can never crash this screen, only show fewer rows
  // until the sign-out completes.
  const orders = (ordersQuery.data ?? []).filter((o) => Array.isArray(o.shopOrders));

  if (!user) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyIconWrap}>
          <Text style={styles.emptyEmoji}>🧾</Text>
        </View>
        <Text style={styles.emptyTitle}>Sign in to see your orders</Text>
        <Pressable
          style={styles.signInButton}
          onPress={() => router.push("/(auth)/sign-in")}
        >
          <Text style={styles.signInButtonText}>Sign In</Text>
        </Pressable>
      </View>
    );
  }

  if (ordersQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!orders.length) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyIconWrap}>
          <Text style={styles.emptyEmoji}>🧾</Text>
        </View>
        <Text style={styles.emptyTitle}>No orders yet</Text>
        <Text style={styles.emptyText}>Your placed orders will show up here</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Orders</Text>
      <FlatList
        data={orders}
        keyExtractor={(o) => o._id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        renderItem={({ item }) => {
          const shopNames = item.shopOrders
            .map((so) => (typeof so.shop === "object" ? (so.shop as Shop).name : "Restaurant"))
            .join(", ");
          const status = item.shopOrders[0]?.status ?? "pending";
          const statusStyle = STATUS_STYLE[status] ?? STATUS_STYLE.pending;
          return (
            <Pressable style={styles.card} onPress={() => router.push(`/order/${item._id}`)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.shopName} numberOfLines={1}>
                  {shopNames}
                </Text>
                <Text style={styles.date}>
                  {new Date(item.createdAt).toLocaleDateString()} · ₹{item.totalAmount}
                </Text>
                <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
                  <Text style={[styles.statusText, { color: statusStyle.fg }]}>
                    {STATUS_LABEL[status] ?? status}
                  </Text>
                </View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 60 },
  title: { ...typography.h1, color: colors.text, paddingHorizontal: spacing.lg },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.xxl,
    gap: spacing.xs,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  emptyEmoji: { fontSize: 38 },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: "center" },
  emptyTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
  signInButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md + 1,
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  signInButtonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    ...shadow.sm,
  },
  shopName: { fontSize: 15, fontWeight: "700", color: colors.text },
  date: { fontSize: 13, color: colors.muted, marginTop: 4 },
  statusPill: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    marginTop: spacing.sm,
  },
  statusText: { fontSize: 11, fontWeight: "700" },
  chevron: { fontSize: 24, color: colors.muted },
});
