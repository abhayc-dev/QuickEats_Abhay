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
import { Link, router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, apiErrorMessage } from "../../lib/api";
import { signInWithGoogle, GoogleSignInUnavailableError } from "../../lib/googleAuth";
import { useAuthStore } from "../../store/auth";
import { colors, radius, shadow, spacing, typography } from "../../lib/theme";
import GoogleButton from "../../components/GoogleButton";
import OrDivider from "../../components/OrDivider";
import GroviaLogo from "../../components/GroviaLogo";

export default function SignIn() {
  const signIn = useAuthStore((s) => s.signIn);
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const goToDestination = () => {
    router.replace(redirect ? (redirect as any) : "/(tabs)");
  };

  const skip = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  };

  const onSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Missing fields", "Please enter email and password.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signin", { email, password });
      if (data.role !== "user") {
        Alert.alert(
          "Not a customer account",
          "This app is for ordering groceries. Store partner and delivery accounts use their own apps."
        );
        return;
      }
      const { token, ...user } = data;
      await signIn(user, token);
      goToDestination();
    } catch (error) {
      Alert.alert("Sign in failed", apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const onGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      // Existing accounts only: matches the web app's sign-in behavior,
      // which doesn't collect a mobile number here. New Google users need
      // to use Sign Up first (mobile is required to create an account).
      const { user, token } = await signInWithGoogle("user");
      if (user.role !== "user") {
        Alert.alert(
          "Not a customer account",
          "This app is for ordering groceries. Store partner and delivery accounts use their own apps."
        );
        return;
      }
      await signIn(user, token);
      goToDestination();
    } catch (error) {
      if (error instanceof GoogleSignInUnavailableError) {
        Alert.alert("Google Sign-In unavailable", error.message);
      } else {
        Alert.alert("Google sign-in failed", (error as Error).message);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Pressable style={[styles.skipButton, { top: insets.top + 10 }]} onPress={skip} hitSlop={10}>
        <Text style={styles.skipButtonText}>✕</Text>
      </Pressable>

      <View style={styles.logoWrap}>
        <GroviaLogo size={88} showWordmark={false} />
      </View>
      <Text style={styles.title}>Grovia</Text>
      <Text style={styles.subtitle}>
        {redirect ? "Sign in to complete your order" : "Sign in to order groceries"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Pressable style={styles.button} onPress={onSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign In</Text>
        )}
      </Pressable>

      <OrDivider />
      <GoogleButton onPress={onGoogleSignIn} loading={googleLoading} />

      <Link href={{ pathname: "/(auth)/sign-up", params: redirect ? { redirect } : {} }} asChild>
        <Pressable>
          <Text style={styles.link}>Don't have an account? Sign up</Text>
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
  skipButton: {
    position: "absolute",
    right: spacing.lg + 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.sm,
  },
  skipButtonText: { fontSize: 16, color: colors.muted, fontWeight: "700" },
  logoWrap: {
    alignSelf: "center",
    width: 112,
    height: 112,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md + 2,
    ...shadow.md,
  },
  title: {
    ...typography.display,
    fontSize: 34,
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
