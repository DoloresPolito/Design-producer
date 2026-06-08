import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function InformacionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { clubInfo, updateClubInfo } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...clubInfo });

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateClubInfo(form);
    setEditing(false);
  };

  const rows = [
    { label: "Nombre", value: clubInfo.nombre, key: "nombre" as const },
    { label: "Deporte", value: clubInfo.deporte, key: "deporte" as const },
    { label: "Ubicación", value: clubInfo.ubicacion, key: "ubicacion" as const },
    { label: "Correo electrónico", value: clubInfo.correo, key: "correo" as const },
    { label: "Inicio del club", value: clubInfo.inicio, key: "inicio" as const },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Información</Text>
          </View>
        </View>
        <View style={[styles.logoCircle, { marginTop: 12, alignSelf: "center" }]}>
          <Feather name="activity" size={28} color="#FFFFFF" />
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {rows.map((row, idx) => (
            <View
              key={row.key}
              style={[styles.row, idx < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
            >
              <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{row.label}</Text>
              <Text style={[styles.rowValue, { color: colors.foreground }]}>{row.value}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={[styles.editBtn, { backgroundColor: colors.primary }]} onPress={() => setEditing(true)}>
          <Text style={styles.editBtnText}>Editar</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={editing} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Editar información</Text>
            {rows.map((row) => (
              <View key={row.key} style={styles.field}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{row.label}</Text>
                <TextInput
                  value={form[row.key]}
                  onChangeText={(v) => setForm((f) => ({ ...f, [row.key]: v }))}
                  style={[styles.fieldInput, { color: colors.foreground, borderColor: colors.border, fontFamily: "Inter_400Regular" }]}
                />
              </View>
            ))}
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => { setForm({ ...clubInfo }); setEditing(false); }}>
                <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  headerTop: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 10 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 16 },
  headerSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  logoCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 14 },
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  rowLabel: { fontFamily: "Inter_400Regular", fontSize: 14, width: 100 },
  rowValue: { fontFamily: "Inter_400Regular", fontSize: 14, flex: 1 },
  editBtn: { paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 4 },
  editBtnText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalContent: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 12 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18, marginBottom: 4 },
  field: { gap: 4 },
  fieldLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  fieldInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  cancelText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  saveBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  saveBtnText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
