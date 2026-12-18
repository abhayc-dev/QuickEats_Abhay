import { View, Text, Pressable, StyleSheet, Modal } from "react-native";
import { colors, radius, shadow, spacing, typography } from "../lib/theme";
import { FREE_DELIVERY_THRESHOLD } from "../lib/delivery";

export default function FreeDeliveryModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </Pressable>

          <View style={styles.iconWrap}>
            <Text style={styles.icon}>🛵</Text>
          </View>
          <Text style={styles.title}>Get FREE Delivery</Text>
          <Text style={styles.subtitle}>
            on shopping products worth ₹{FREE_DELIVERY_THRESHOLD} or more
          </Text>

          <View style={styles.bulletList}>
            <View style={styles.bulletRow}>
              <Text style={styles.bulletCheck}>✓</Text>
              <Text style={styles.bulletText}>
                The total value of items in the cart must be ₹{FREE_DELIVERY_THRESHOLD} or above
              </Text>
            </View>
            <View style={styles.bulletRow}>
              <Text style={styles.bulletCheck}>✓</Text>
              <Text style={styles.bulletText}>Applicable only in select locations</Text>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(10,8,6,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingTop: spacing.xxl,
    alignItems: "center",
    ...shadow.lg,
  },
  closeButton: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: { fontSize: 14, color: colors.muted, fontWeight: "700" },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  icon: { fontSize: 30 },
  title: { ...typography.h1, color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 4, textAlign: "center" },
  bulletList: { width: "100%", marginTop: spacing.xl, gap: spacing.md },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  bulletCheck: { color: colors.success, fontWeight: "800", fontSize: 14, marginTop: 1 },
  bulletText: { flex: 1, fontSize: 13.5, color: colors.text, lineHeight: 19 },
});
