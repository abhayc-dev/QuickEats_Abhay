import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Link, router } from "expo-router";
import { api, apiErrorMessage } from "../../lib/api";
import { useAuthStore } from "../../store/auth";
import { Image } from "expo-image";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";
import EyeIcon from "../../components/EyeIcon";

export default function SignIn() {
  const signIn = useAuthStore((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Missing fields", "Please enter email and password.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signin", { email, password });
      if (data.role !== "owner") {
        Alert.alert(
          "Not a partner account",
          "This app is for store partners only. Sign in with your Grovia partner account."
        );
        return;
      }
      const { token, ...user } = data;
      await signIn(user, token);
      router.replace("/");
    } catch (error) {
      Alert.alert("Sign in failed", apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.logoWrap}>
        <Image
          source={require("../../assets/images/grovia-icon.png")}
          style={{ width: 92, height: 92 }}
          contentFit="contain"
        />
      </View>
      <Text style={styles.title}>Grovia Partner</Text>
      <Text style={styles.subtitle}>Manage your store on the go</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <View style={styles.passwordRow}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Password"
          placeholderTextColor={colors.muted}
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <Pressable
          style={styles.eyeButton}
          onPress={() => setShowPassword((s) => !s)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? "Hide password" : "Show password"}
          accessibilityState={{ expanded: showPassword }}
        >
          <EyeIcon open={showPassword} color={colors.muted} />
        </Pressable>
      </View>

      <Pressable style={styles.button} onPress={onSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign In</Text>
        )}
      </Pressable>

      <Link href="/(auth)/sign-up" asChild>
        <Pressable>
          <Text style={styles.link}>New partner? Create an account</Text>
        </Pressable>
      </Link>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl + 4,
    backgroundColor: colors.bg,
  },
  logoWrap: {
    alignSelf: "center",
    width: 132,
    height: 132,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md + 2,
    ...shadow.md,
  },
  title: {
    ...typography.h1,
    fontSize: 26,
    color: colors.primary,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    marginTop: spacing.xs + 2,
    marginBottom: spacing.xxxl,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    fontSize: 16,
    marginBottom: spacing.md + 2,
    ...shadow.sm,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    marginBottom: spacing.md + 2,
    ...shadow.sm,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    fontSize: 16,
    color: colors.text,
  },
  eyeButton: { paddingHorizontal: spacing.lg },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 3,
    alignItems: "center",
    marginTop: spacing.sm,
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  link: {
    color: colors.primary,
    textAlign: "center",
    marginTop: spacing.xl,
    fontSize: 14,
  },
});
