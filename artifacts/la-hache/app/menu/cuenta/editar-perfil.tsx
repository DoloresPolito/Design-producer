import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type ProfileField = {
  key: string;
  label: string;
  value: string;
  keyboardType?: "default" | "phone-pad" | "email-address";
};

export default function EditarPerfilScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [fields, setFields] = useState<ProfileField[]>([
    { key: "nombre", label: "Nombre", value: "Francisco" },
    { key: "apellido", label: "Apellido", value: "Manzon" },
    { key: "telefono", label: "Teléfono", value: "11 34709607", keyboardType: "phone-pad" },
    { key: "correo", label: "Correo electrónico", value: "franciscomayo@gmail.com", keyboardType: "email-address" },
    { key: "nacimiento", label: "Fecha de nacimiento", value: "14 de noviembre de 2001" },
  ]);

  const updateField = (key: string, value: string) =>
    setFields((prev) => prev.map((f) => (f.key === key ? { ...f, value } : f)));

  const initials = [fields[0].value[0], fields[1].value[0]].join("").toUpperCase();

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 24 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.photoLabel}>Agregar foto de perfil</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === "web" ? 120 : 100 + insets.bottom },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {fields.map((field, idx) => (
            <View
              key={field.key}
              style={[
                styles.fieldRow,
                idx < fields.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
            >
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{field.label}</Text>
              <TextInput
                value={field.value}
                onChangeText={(v) => updateField(field.key, v)}
                keyboardType={field.keyboardType ?? "default"}
                style={[styles.fieldInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Guardar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  headerTop: { paddingHorizontal: 16 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  avatarSection: { alignItems: "center", gap: 10, marginTop: 16 },
  avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 24 },
  photoLabel: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 13 },
  content: { padding: 16, gap: 0 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  fieldRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  fieldLabel: { fontFamily: "Inter_400Regular", fontSize: 14, width: 110 },
  fieldInput: { flex: 1, fontSize: 14 },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  saveBtn: { paddingVertical: 16, borderRadius: 14, alignItems: "center" },
  saveBtnText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 16 },
});
