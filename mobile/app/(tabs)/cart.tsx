import { useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useCartStore } from "../../store/cart";
import { useAuthStore } from "../../store/auth";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";
import { deliveryChargeFor, amountLeftForFreeDelivery } from "../../lib/delivery";
import FreeDeliveryModal from "../../components/FreeDeliveryModal";

export default function Cart() {
  const cart = useCartStore();
  const user = useAuthStore((s) => s.user);
  const [offerModalVisible, setOfferModalVisible] = useState(false);

  const itemsTotal = cart.totalAmount();
  const originalItemsTotal = cart.originalTotalAmount();
  const deliveryCharge = deliveryChargeFor(itemsTotal);
  const grandTotal = itemsTotal + deliveryCharge;
  const amountLeft = amountLeftForFreeDelivery(itemsTotal);

  const onCheckout = () => {
    if (!user) {
      router.push({ pathname: "/(auth)/sign-in", params: { redirect: "/checkout" } });
      return;
    }
    router.push("/checkout");
  };

  if (cart.items.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIconWrap}>
          <Text style={styles.emptyEmoji}>🛒</Text>
        </View>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>Add products from a store to get started</Text>
        <Pressable style={styles.browseButton} onPress={() => router.push("/(tabs)")}>
          <Text style={styles.browseButtonText}>Browse stores</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Cart</Text>
      <Text style={styles.shopName}>{cart.items[0].shopName}</Text>

      <FlatList
        data={cart.items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.md, gap: spacing.md }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.image }} style={styles.image} contentFit="cover" />
            <View style={{ flex: 1, paddingHorizontal: spacing.md }}>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
                {!!item.originalPrice && (
                  <>
                    <Text style={styles.itemOldPrice}>₹{item.originalPrice}</Text>
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountBadgeText}>
                        {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                      </Text>
                    </View>
                  </>
                )}
              </View>
            </View>
            <View style={styles.stepper}>
              <Pressable
                style={styles.stepperButton}
                onPress={() => cart.updateQuantity(item.id, item.quantity - 1)}
              >
                <Text style={styles.stepperText}>−</Text>
              </Pressable>
              <Text style={styles.stepperCount}>{item.quantity}</Text>
              <Pressable
                style={styles.stepperButton}
                onPress={() => cart.updateQuantity(item.id, item.quantity + 1)}
              >
                <Text style={styles.stepperText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        {amountLeft > 0 && (
          <View style={styles.nudgeRow}>
            <Text style={styles.nudgeIcon}>🛵</Text>
            <Text style={styles.nudgeText}>
              Add products worth ₹{amountLeft} more to get FREE delivery
            </Text>
            <Pressable style={styles.infoButton} onPress={() => setOfferModalVisible(true)}>
              <Text style={styles.infoButtonText}>ⓘ</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.billingCard}>
          <View style={styles.billingRow}>
            <View style={styles.billingLabelWrap}>
              <Text style={styles.billingIcon}>🛍️</Text>
              <Text style={styles.billingLabel}>Items total</Text>
            </View>
            <View style={styles.billingValueWrap}>
              {originalItemsTotal > itemsTotal && (
                <Text style={styles.billingOldValue}>₹{originalItemsTotal}</Text>
              )}
              <Text style={styles.billingValue}>₹{itemsTotal}</Text>
            </View>
          </View>

          <View style={styles.billingRow}>
            <View style={styles.billingLabelWrap}>
              <Text style={styles.billingIcon}>🛵</Text>
              <Text style={styles.billingLabel}>Delivery charge</Text>
              <Pressable onPress={() => setOfferModalVisible(true)}>
                <Text style={styles.infoButtonText}>ⓘ</Text>
              </Pressable>
            </View>
            <View style={styles.billingValueWrap}>
              {deliveryCharge === 0 ? (
                <>
                  <Text style={styles.billingOldValue}>₹30</Text>
                  <Text style={styles.freeValue}>FREE</Text>
                </>
              ) : (
                <Text style={styles.billingValue}>₹{deliveryCharge}</Text>
              )}
            </View>
          </View>

          <View style={styles.billingDivider} />

          <View style={styles.billingRow}>
            <Text style={styles.grandTotalLabel}>Grand Total</Text>
            <Text style={styles.grandTotalValue}>₹{grandTotal}</Text>
          </View>
        </View>

        <Pressable style={styles.checkoutButton} onPress={onCheckout}>
          <Text style={styles.checkoutButtonText}>
            {user ? "Proceed to Checkout" : "Sign In to Checkout"}
          </Text>
        </Pressable>
      </View>

      <FreeDeliveryModal
        visible={offerModalVisible}
        onClose={() => setOfferModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 60 },
  title: { ...typography.h1, color: colors.text, paddingHorizontal: spacing.lg },
  shopName: { fontSize: 14, color: colors.muted, paddingHorizontal: spacing.lg, marginTop: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.sm + 2,
    ...shadow.sm,
  },
  image: { width: 60, height: 60, borderRadius: radius.md, backgroundColor: colors.border },
  itemName: { fontSize: 15, fontWeight: "700", color: colors.text },
  priceRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs + 2, marginTop: 4, flexWrap: "wrap" },
  itemPrice: { fontSize: 14, fontWeight: "700", color: colors.text },
  itemOldPrice: { fontSize: 12, color: colors.muted, textDecorationLine: "line-through" },
  discountBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
    borderRadius: radius.sm - 2,
  },
  discountBadgeText: { fontSize: 10.5, fontWeight: "800", color: colors.primaryDark },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: 2,
  },
  stepperButton: { paddingHorizontal: 11, paddingVertical: 9 },
  stepperText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  stepperCount: { color: "#fff", fontWeight: "800", minWidth: 18, textAlign: "center" },
  footer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    ...shadow.lg,
  },
  nudgeRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.xs + 2,
  },
  nudgeIcon: { fontSize: 16 },
  nudgeText: { flex: 1, fontSize: 12.5, fontWeight: "700", color: colors.primaryDark },
  infoButton: { paddingHorizontal: 2 },
  infoButtonText: { fontSize: 15, color: colors.primaryDark, fontWeight: "800" },
  billingCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    marginBottom: spacing.md,
  },
  billingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  billingLabelWrap: { flexDirection: "row", alignItems: "center", gap: spacing.xs + 2 },
  billingIcon: { fontSize: 14 },
  billingLabel: { fontSize: 13.5, color: colors.text, fontWeight: "600" },
  billingValueWrap: { flexDirection: "row", alignItems: "center", gap: spacing.xs + 2 },
  billingValue: { fontSize: 13.5, color: colors.text, fontWeight: "700" },
  billingOldValue: { fontSize: 12, color: colors.muted, textDecorationLine: "line-through" },
  freeValue: { fontSize: 13.5, color: colors.success, fontWeight: "800" },
  billingDivider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
  grandTotalLabel: { fontSize: 15, color: colors.text, fontWeight: "800" },
  grandTotalValue: { fontSize: 16, color: colors.text, fontWeight: "800" },
  checkoutButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 3,
    alignItems: "center",
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  checkoutButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm, backgroundColor: colors.bg, paddingHorizontal: spacing.xxl },
  emptyIconWrap: {
    width: 96,
    height: 96,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  emptyEmoji: { fontSize: 44 },
  emptyTitle: { ...typography.h1, color: colors.text },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: "center" },
  browseButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  browseButtonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
