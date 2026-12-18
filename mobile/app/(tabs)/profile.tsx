import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import { useAuthStore } from "../../store/auth";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";

export default function Profile() {
  const { user, signOut } = useAuthStore();

  const onSignOut = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.guestContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>👤</Text>
        </View>
        <Text style={styles.guestTitle}>You're browsing as a guest</Text>
        <Text style={styles.guestText}>Sign in to view your profile and past orders</Text>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push("/(auth)/sign-in")}
        >
          <Text style={styles.primaryButtonText}>Sign In</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/(auth)/sign-up")}>
          <Text style={styles.guestLink}>Create an account</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user?.fullName?.[0]?.toUpperCase() ?? "U"}</Text>
      </View>
      <Text style={styles.name}>{user?.fullName}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <View style={styles.infoCard}>
        <InfoRow label="Mobile" value={String(user?.mobile ?? "-")} first />
        <InfoRow label="Account type" value={user?.role ?? "-"} />
      </View>

      <Pressable style={styles.signOutButton} onPress={onSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}

function InfoRow({ label, value, first }: { label: string; value: string; first?: boolean }) {
  return (
    <View style={[styles.infoRow, first && { borderTopWidth: 0 }]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 80, alignItems: "center" },
  guestContainer: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.xs,
  },
  guestTitle: { ...typography.h2, color: colors.text, marginTop: spacing.lg + 2 },
  guestText: { fontSize: 14, color: colors.muted, textAlign: "center", marginBottom: spacing.lg + 2 },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md + 2,
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  primaryButtonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  guestLink: { color: colors.primary, fontWeight: "600", marginTop: spacing.lg, fontSize: 14 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
  },
  avatarText: { color: "#fff", fontSize: 34, fontWeight: "800" },
  name: { ...typography.h1, color: colors.text, marginTop: spacing.md + 2 },
  email: { fontSize: 14, color: colors.muted, marginTop: 4 },
  infoCard: {
    width: "88%",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    marginTop: spacing.xxl + 4,
    padding: spacing.xs,
    ...shadow.sm,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  infoLabel: { fontSize: 14, color: colors.muted },
  infoValue: { fontSize: 14, color: colors.text, fontWeight: "600", textTransform: "capitalize" },
  signOutButton: {
    marginTop: spacing.xxxl,
    backgroundColor: colors.dangerLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md + 1,
  },
  signOutText: { color: colors.danger, fontWeight: "700" },
});
