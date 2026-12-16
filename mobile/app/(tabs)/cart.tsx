import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useCartStore } from "../../store/cart";
import { useAuthStore } from "../../store/auth";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";

export default function Cart() {
  const cart = useCartStore();
  const user = useAuthStore((s) => s.user);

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
        <Text style={styles.emptyText}>Add dishes from a restaurant to get started</Text>
        <Pressable style={styles.browseButton} onPress={() => router.push("/(tabs)")}>
          <Text style={styles.browseButtonText}>Browse restaurants</Text>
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
              <Text style={styles.itemPrice}>₹{item.price}</Text>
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
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>₹{cart.totalAmount()}</Text>
        </View>
        <Pressable style={styles.checkoutButton} onPress={onCheckout}>
          <Text style={styles.checkoutButtonText}>
            {user ? "Proceed to Checkout" : "Sign In to Checkout"}
          </Text>
        </Pressable>
      </View>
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
  itemPrice: { fontSize: 13, color: colors.muted, marginTop: 3, fontWeight: "600" },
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
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.md, alignItems: "center" },
  totalLabel: { fontSize: 15, color: colors.muted, fontWeight: "600" },
  totalValue: { fontSize: 22, fontWeight: "800", color: colors.text },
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
