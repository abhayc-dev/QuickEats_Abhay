import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as Location from "expo-location";
import { router } from "expo-router";
import { api, apiErrorMessage } from "../lib/api";
import { useCartStore } from "../store/cart";
import { useLocationStore } from "../store/location";
import { useAuthStore } from "../store/auth";
import { colors, radius, shadow, spacing, typography } from "../lib/theme";
import { deliveryChargeFor } from "../lib/delivery";
import type { Order } from "../types";

type PaymentMethod = "cod" | "online";

export default function Checkout() {
  const cart = useCartStore();
  const savedLocation = useLocationStore();
  const user = useAuthStore((s) => s.user);
  const [addressText, setAddressText] = useState(savedLocation.address ?? "");
  const [coords, setCoords] = useState({
    latitude: savedLocation.latitude ?? 0,
    longitude: savedLocation.longitude ?? 0,
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [locating, setLocating] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    // Reachable only via the Cart's own sign-in gate, but guard here too in
    // case of a stale deep link or a session that logged out mid-checkout.
    if (!user) {
      router.replace({ pathname: "/(auth)/sign-in", params: { redirect: "/checkout" } });
    }
  }, [user]);

  const itemsTotal = cart.totalAmount();
  const originalItemsTotal = cart.originalTotalAmount();
  const deliveryCharge = deliveryChargeFor(itemsTotal);
  const total = itemsTotal + deliveryCharge;

  const useCurrentLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Enable location access to auto-fill your address.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      const formatted = [place?.name, place?.street, place?.city, place?.region]
        .filter(Boolean)
        .join(", ");
      setAddressText(formatted || `${pos.coords.latitude}, ${pos.coords.longitude}`);
      setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    } catch {
      Alert.alert("Location error", "Could not fetch your current location.");
    } finally {
      setLocating(false);
    }
  };

  const placeOrder = async () => {
    if (!addressText.trim()) {
      Alert.alert("Address required", "Please enter or fetch a delivery address.");
      return;
    }
    if (!coords.latitude || !coords.longitude) {
      Alert.alert(
        "Precise location needed",
        "Please tap 'Use current location' so we can pinpoint your delivery address."
      );
      return;
    }
    if (paymentMethod === "online") {
      Alert.alert(
        "Online payment coming soon",
        "Online payment needs a native build (Razorpay SDK) which isn't wired up yet in this preview. Please pay with Cash on Delivery for now."
      );
      return;
    }

    setPlacing(true);
    try {
      const { data } = await api.post<Order>("/order/place-order", {
        cartItems: cart.items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          shop: i.shop,
        })),
        paymentMethod,
        deliveryAddress: { text: addressText, latitude: coords.latitude, longitude: coords.longitude },
        totalAmount: total,
      });
      cart.clear();
      router.replace({ pathname: "/order-placed", params: { orderId: data._id } });
    } catch (error) {
      Alert.alert("Order failed", apiErrorMessage(error));
    } finally {
      setPlacing(false);
    }
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.section}>Delivery Address</Text>
      <TextInput
        style={styles.addressInput}
        placeholder="Enter your full delivery address"
        multiline
        value={addressText}
        onChangeText={setAddressText}
      />
      <Pressable style={styles.locateButton} onPress={useCurrentLocation} disabled={locating}>
        {locating ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text style={styles.locateButtonText}>📍 Use current location</Text>
        )}
      </Pressable>

      <Text style={styles.section}>Payment Method</Text>
      <Pressable
        style={[styles.paymentOption, paymentMethod === "cod" && styles.paymentOptionActive]}
        onPress={() => setPaymentMethod("cod")}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.paymentTitle}>Cash on Delivery</Text>
          <Text style={styles.paymentSubtitle}>Pay when your order arrives</Text>
        </View>
        <View style={[styles.radio, paymentMethod === "cod" && styles.radioActive]}>
          {paymentMethod === "cod" && <View style={styles.radioDot} />}
        </View>
      </Pressable>
      <Pressable
        style={[styles.paymentOption, paymentMethod === "online" && styles.paymentOptionActive]}
        onPress={() => setPaymentMethod("online")}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.paymentTitle}>Pay Online (Razorpay)</Text>
          <Text style={styles.paymentSubtitle}>Coming soon in this preview build</Text>
        </View>
        <View style={[styles.radio, paymentMethod === "online" && styles.radioActive]}>
          {paymentMethod === "online" && <View style={styles.radioDot} />}
        </View>
      </Pressable>

      <Text style={styles.section}>Order Summary</Text>
      <View style={styles.summaryCard}>
        {cart.items.map((item) => (
          <View key={item.id} style={styles.summaryRow}>
            <Text style={styles.summaryItem}>
              {item.quantity} × {item.name}
            </Text>
            <Text style={styles.summaryItem}>₹{item.price * item.quantity}</Text>
          </View>
        ))}

        <View style={styles.summaryDivider} />

        <View style={styles.summaryRow}>
          <View style={styles.summaryLabelWrap}>
            <Text style={styles.summaryBillingIcon}>🛍️</Text>
            <Text style={styles.summaryItem}>Items total</Text>
          </View>
          <View style={styles.summaryValueWrap}>
            {originalItemsTotal > itemsTotal && (
              <Text style={styles.summaryOldValue}>₹{originalItemsTotal}</Text>
            )}
            <Text style={styles.summaryItem}>₹{itemsTotal}</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.summaryLabelWrap}>
            <Text style={styles.summaryBillingIcon}>🛵</Text>
            <Text style={styles.summaryItem}>Delivery charge</Text>
          </View>
          <View style={styles.summaryValueWrap}>
            {deliveryCharge === 0 ? (
              <>
                <Text style={styles.summaryOldValue}>₹30</Text>
                <Text style={styles.summaryFreeValue}>FREE</Text>
              </>
            ) : (
              <Text style={styles.summaryItem}>₹{deliveryCharge}</Text>
            )}
          </View>
        </View>

        <View style={[styles.summaryRow, styles.summaryTotalRow]}>
          <Text style={styles.summaryTotalLabel}>Grand Total</Text>
          <Text style={styles.summaryTotalValue}>₹{total}</Text>
        </View>
      </View>

      <Pressable style={styles.placeButton} onPress={placeOrder} disabled={placing}>
        {placing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.placeButtonText}>Place Order · ₹{total}</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  section: { ...typography.label, textTransform: "uppercase", color: colors.muted, marginTop: spacing.xl, marginBottom: spacing.sm },
  addressInput: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    minHeight: 72,
    textAlignVertical: "top",
    fontSize: 15,
    color: colors.text,
    ...shadow.sm,
  },
  locateButton: {
    marginTop: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  locateButtonText: { color: colors.primaryDark, fontWeight: "700" },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    marginBottom: spacing.sm,
    ...shadow.sm,
  },
  paymentOptionActive: { backgroundColor: colors.primaryLight },
  paymentTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  paymentSubtitle: { fontSize: 12, color: colors.muted, marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: { borderColor: colors.primary },
  radioDot: { width: 11, height: 11, borderRadius: radius.pill, backgroundColor: colors.primary },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    ...shadow.sm,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  summaryItem: { fontSize: 13, color: colors.text },
  summaryDivider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.sm },
  summaryLabelWrap: { flexDirection: "row", alignItems: "center", gap: spacing.xs + 2 },
  summaryValueWrap: { flexDirection: "row", alignItems: "center", gap: spacing.xs + 2 },
  summaryBillingIcon: { fontSize: 13 },
  summaryOldValue: { fontSize: 11.5, color: colors.muted, textDecorationLine: "line-through" },
  summaryFreeValue: { fontSize: 13, color: colors.success, fontWeight: "800" },
  summaryTotalRow: { marginTop: spacing.xs, marginBottom: 0, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  summaryTotalLabel: { fontSize: 15, fontWeight: "800", color: colors.text },
  summaryTotalValue: { fontSize: 15, fontWeight: "800", color: colors.text },
  placeButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: "center",
    marginTop: spacing.xxl,
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  placeButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
