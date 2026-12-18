import { useState } from "react";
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
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { colors, radius, shadow, spacing } from "../lib/theme";
import { CATEGORIES, type Category, type Item } from "../types";

export interface ItemFormValues {
  name: string;
  description: string;
  category: Category;
  foodType: "veg" | "non-veg";
  price: string;
  discount: string;
  imageUri: string | null;
}

export default function ItemForm({
  initial,
  existingImage,
  submitLabel,
  onSubmit,
}: {
  initial?: Partial<Item>;
  existingImage?: string;
  submitLabel: string;
  onSubmit: (values: ItemFormValues) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<Category>(initial?.category ?? "Vegetables");
  const [foodType, setFoodType] = useState<"veg" | "non-veg">(initial?.foodType ?? "veg");
  const [price, setPrice] = useState(initial?.price ? String(initial.price) : "");
  const [discount, setDiscount] = useState(initial?.discount ? String(initial.discount) : "0");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Live preview of what the customer app will actually show, so it's
  // obvious at a glance that "price" is the original/compare price and the
  // discount is applied on top of it, not the other way round.
  const priceNum = Number(price);
  const discountNum = Number(discount || "0");
  const finalPrice =
    price && !isNaN(priceNum) && priceNum > 0 && !isNaN(discountNum) && discountNum > 0
      ? Math.round(priceNum - (priceNum * discountNum) / 100)
      : null;

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow photo library access to upload a photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim() || !price) {
      Alert.alert("Missing fields", "Please enter a name and price.");
      return;
    }
    if (!imageUri && !existingImage) {
      Alert.alert("Photo required", "Please add a photo of this item.");
      return;
    }
    const priceNum = Number(price);
    const discountNum = Number(discount || "0");
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert("Invalid price", "Please enter a valid price.");
      return;
    }
    if (isNaN(discountNum) || discountNum < 0 || discountNum > 100) {
      Alert.alert("Invalid discount", "Discount must be between 0 and 100.");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({ name, description, category, foodType, price, discount, imageUri });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Pressable style={styles.imagePicker} onPress={pickImage}>
        {imageUri || existingImage ? (
          <Image source={{ uri: imageUri || existingImage }} style={styles.imagePreview} contentFit="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>📷 Add item photo</Text>
          </View>
        )}
      </Pressable>

      <Text style={styles.label}>Item name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Fresh Tomatoes (1kg)" />

      <Text style={styles.label}>Description (optional)</Text>
      <TextInput
        style={[styles.input, styles.descInput]}
        value={description}
        onChangeText={setDescription}
        placeholder="Short description"
        multiline
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chipRow}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c}
            style={[styles.chip, category === c && styles.chipActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Type</Text>
      <View style={styles.chipRow}>
        <Pressable
          style={[styles.chip, foodType === "veg" && styles.chipActiveGreen]}
          onPress={() => setFoodType("veg")}
        >
          <Text style={[styles.chipText, foodType === "veg" && styles.chipTextActive]}>Veg</Text>
        </Pressable>
        <Pressable
          style={[styles.chip, foodType === "non-veg" && styles.chipActiveRed]}
          onPress={() => setFoodType("non-veg")}
        >
          <Text style={[styles.chipText, foodType === "non-veg" && styles.chipTextActive]}>Non-veg</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Price (₹)</Text>
          <TextInput
            style={styles.input}
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            placeholder="0"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Discount (%)</Text>
          <TextInput
            style={styles.input}
            value={discount}
            onChangeText={setDiscount}
            keyboardType="numeric"
            placeholder="0"
          />
        </View>
      </View>

      {finalPrice !== null && (
        <View style={styles.pricePreview}>
          <Text style={styles.pricePreviewText}>
            Customers will see <Text style={styles.pricePreviewFinal}>₹{finalPrice}</Text>
            {"  "}
            <Text style={styles.pricePreviewOriginal}>₹{Number(price)}</Text>
            {"  "}
            <Text style={styles.pricePreviewPercent}>{discount || 0}% OFF</Text>
          </Text>
        </View>
      )}

      <Pressable style={styles.button} onPress={handleSubmit} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{submitLabel}</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  imagePicker: { marginBottom: spacing.xl },
  imagePreview: { width: "100%", height: 180, borderRadius: radius.lg, backgroundColor: colors.border },
  imagePlaceholder: {
    width: "100%",
    height: 180,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholderText: { color: colors.muted, fontSize: 14, fontWeight: "600" },
  label: { fontSize: 13, fontWeight: "700", color: colors.text, marginBottom: spacing.xs + 2, marginTop: spacing.xs },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 1,
    fontSize: 15,
    marginBottom: spacing.md + 2,
    color: colors.text,
    ...shadow.sm,
  },
  descInput: { minHeight: 60, textAlignVertical: "top" },
  pricePreview: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginTop: -4,
    marginBottom: spacing.md + 2,
  },
  pricePreviewText: { fontSize: 13, color: colors.text },
  pricePreviewFinal: { fontWeight: "800", color: colors.primaryDark, fontSize: 15 },
  pricePreviewOriginal: { color: colors.muted, textDecorationLine: "line-through" },
  pricePreviewPercent: { fontWeight: "700", color: colors.success },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.md + 2 },
  chip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  chipActive: { backgroundColor: colors.primary },
  chipActiveGreen: { backgroundColor: colors.success },
  chipActiveRed: { backgroundColor: colors.danger },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.text },
  chipTextActive: { color: "#fff", fontWeight: "700" },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: "center",
    marginTop: spacing.sm,
    ...shadow.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
