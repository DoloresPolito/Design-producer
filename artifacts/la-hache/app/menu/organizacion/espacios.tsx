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

import { useApp, type EspacioTipo } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TIPOS: EspacioTipo[] = ["Cancha", "Pista de Vareo", "Otro"];

export default function EspaciosScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { espacios, addEspacio } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [showAdd, setShowAdd] = useState(false);
  const [newNombre, setNewNombre] = useState("");
  const [newTipo, setNewTipo] = useState<EspacioTipo>("Cancha");

  const handleAdd = () => {
    if (!newNombre.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addEspacio({ nombre: newNombre.trim(), tipo: newTipo, medidas: "", suelo: "", orientacion: "" });
    setNewNombre("");
    setNewTipo("Cancha");
    setShowAdd(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Espacios</Text>
          </View>
          <Feather name="activity" size={20} color="rgba(255,255,255,0.5)" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Canchas y sectores</Text>
            <TouchableOpacity onPress={() => setShowAdd(true)} style={styles.addBtn}>
              <Feather name="plus" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
          {espacios.map((esp, idx) => (
            <TouchableOpacity
              key={esp.id}
              style={[styles.row, idx < espacios.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
              onPress={() => { Haptics.selectionAsync(); router.push({ pathname: "/menu/organizacion/editar-sector", params: { id: esp.id } }); }}
            >
              <Text style={[styles.rowName, { color: colors.foreground }]}>{esp.nombre}</Text>
              <View style={styles.rowRight}>
                <Text style={[styles.rowTipo, { color: colors.mutedForeground }]}>{esp.tipo}</Text>
                <Feather name="edit-2" size={15} color={colors.mutedForeground} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.modal, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Nuevo espacio</Text>
            <TextInput
              value={newNombre}
              onChangeText={setNewNombre}
              placeholder="Nombre"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground, borderColor: colors.border, fontFamily: "Inter_400Regular" }]}
            />
            <View style={styles.tipoRow}>
              {TIPOS.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setNewTipo(t)}
                  style={[styles.tipoBtn, { borderColor: colors.border }, newTipo === t && { borderColor: colors.primary, backgroundColor: colors.secondary }]}
                >
                  <Text style={[styles.tipoText, { color: newTipo === t ? colors.primary : colors.foreground }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => setShowAdd(false)}>
                <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.addBtnModal, { backgroundColor: colors.primary }]} onPress={handleAdd}>
                <Text style={styles.addBtnText}>Agregar</Text>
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
  content: { padding: 14 },
  section: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "rgba(0,0,0,0.08)" },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  addBtn: { padding: 4 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  rowName: { fontFamily: "Inter_500Medium", fontSize: 15, flex: 1 },
  rowRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  rowTipo: { fontFamily: "Inter_400Regular", fontSize: 13 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modal: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 14 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  tipoRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  tipoBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  tipoText: { fontFamily: "Inter_500Medium", fontSize: 14 },
  actions: { flexDirection: "row", gap: 10 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  cancelText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  addBtnModal: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  addBtnText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
