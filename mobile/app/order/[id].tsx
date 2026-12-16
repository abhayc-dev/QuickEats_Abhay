import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";
import type { Order, Shop, ShopOrderStatus, User } from "../../types";

const STEPS: ShopOrderStatus[] = ["pending", "preparing", "out of delivery", "delivered"];
const STEP_LABEL: Record<ShopOrderStatus, string> = {
  pending: "Order placed",
  preparing: "Preparing your food",
  "out of delivery": "Out for delivery",
  delivered: "Delivered",
};

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const orderQuery = useQuery({
    queryKey: ["order", id],
    queryFn: async () => (await api.get<Order>(`/order/get-order-by-id/${id}`)).data,
    // Status changes now arrive instantly over the socket connection in the
    // root layout (see patchOrderStatus) — this is just a safety net for a
    // missed event or a dropped connection, not the primary sync path.
    refetchInterval: 60_000,
  });

  if (orderQuery.isLoading || !orderQuery.data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const order = orderQuery.data;
  // See orders.tsx: the backend returns shopOrders as a single object (not
  // an array) for non-"user" roles. Guard here too so a wrong-role session
  // never crashes this screen, even for the one render before the root
  // layout's auto-sign-out effect has a chance to run.
  const shopOrders = Array.isArray(order.shopOrders) ? order.shopOrders : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
      <Stack.Screen options={{ title: `Order #${order._id.slice(-6).toUpperCase()}` }} />

      {shopOrders.map((shopOrder) => {
        const shop = typeof shopOrder.shop === "object" ? (shopOrder.shop as Shop) : null;
        const deliveryBoy =
          typeof shopOrder.assignedDeliveryBoy === "object"
            ? (shopOrder.assignedDeliveryBoy as User)
            : null;
        const stepIndex = STEPS.indexOf(shopOrder.status);

        return (
          <View key={shop?._id ?? shopOrder.shopOrderItems[0]?.name} style={styles.card}>
            <Text style={styles.shopName}>{shop?.name ?? "Restaurant"}</Text>

            <View style={styles.progressRow}>
              {STEPS.map((step, i) => (
                <View key={step} style={{ flex: 1, alignItems: "center" }}>
                  <View
                    style={[
                      styles.progressDot,
                      i <= stepIndex && styles.progressDotActive,
                    ]}
                  />
                  {i < STEPS.length - 1 && (
                    <View
                      style={[
                        styles.progressLine,
                        i < stepIndex && styles.progressLineActive,
                      ]}
                    />
                  )}
                </View>
              ))}
            </View>
            <View style={styles.currentStatusPill}>
              <Text style={styles.currentStatus}>{STEP_LABEL[shopOrder.status]}</Text>
            </View>

            {deliveryBoy && shopOrder.status === "out of delivery" && (
              <Text style={styles.deliveryBoy}>
                Delivery partner: {deliveryBoy.fullName} · {deliveryBoy.mobile}
              </Text>
            )}

            <View style={styles.divider} />

            {shopOrder.shopOrderItems.map((item, idx) => (
              <View key={idx} style={styles.itemRow}>
                <Text style={styles.itemText}>
                  {item.quantity} × {item.name}
                </Text>
                <Text style={styles.itemText}>₹{item.price * item.quantity}</Text>
              </View>
            ))}
            <View style={[styles.itemRow, { marginTop: 4 }]}>
              <Text style={styles.subtotalLabel}>Subtotal</Text>
              <Text style={styles.subtotalLabel}>₹{shopOrder.subtotal}</Text>
            </View>
          </View>
        );
      })}

      <View style={styles.card}>
        <Text style={styles.shopName}>Delivery Details</Text>
        <Text style={styles.detailText}>{order.deliveryAddress.text}</Text>
        <Text style={styles.detailLabel}>
          Payment: {order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online"}
        </Text>
        <View style={[styles.itemRow, { marginTop: spacing.sm + 2 }]}>
          <Text style={styles.subtotalLabel}>Order Total</Text>
          <Text style={styles.subtotalLabel}>₹{order.totalAmount}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md + 2,
    ...shadow.sm,
  },
  shopName: { ...typography.h2, color: colors.text, marginBottom: spacing.lg - 2 },
  progressRow: { flexDirection: "row", alignItems: "center", marginBottom: spacing.sm },
  progressDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.border,
  },
  progressDotActive: { backgroundColor: colors.primary },
  progressLine: {
    position: "absolute",
    top: 6,
    left: "50%",
    right: "-50%",
    height: 2,
    backgroundColor: colors.border,
  },
  progressLineActive: { backgroundColor: colors.primary },
  currentStatusPill: {
    alignSelf: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.xs + 2,
  },
  currentStatus: { fontSize: 13, fontWeight: "700", color: colors.primaryDark },
  deliveryBoy: { fontSize: 13, color: colors.muted, textAlign: "center", marginTop: spacing.sm },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.lg - 2 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.xs + 2 },
  itemText: { fontSize: 13, color: colors.text },
  subtotalLabel: { fontSize: 14, fontWeight: "700", color: colors.text },
  detailText: { fontSize: 14, color: colors.text, marginTop: spacing.xs + 2 },
  detailLabel: { fontSize: 13, color: colors.muted, marginTop: spacing.sm + 2 },
});
