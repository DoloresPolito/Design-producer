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
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp, type Miembro, type Rol } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ROLES: Rol[] = ["Lector", "Editor", "Administrador", "Supervisor"];

const ROL_DESC: Record<Rol, string> = {
  Lector: "Permite visualizar toda la información del club y los reportes para mantenerse informado, pero no tiene permisos para cargar datos ni realizar modificaciones en el sistema.",
  Editor: "Habilitado para la carga y edición de datos operativos del día a día (clima, stock, canchas). No tiene acceso a reportes semanales ni a la gestión de otros usuarios.",
  Administrador: "Poder control sobre la carga de datos y acceso total a reportes semanales, mensuales y anuales. Puede supervisar toda la información, pero no tiene permisos para cambiar los roles de otros miembros.",
  Supervisor: "Es el máximo nivel de autoridad. Además de tener acceso a toda la información y reportes, es el único habilitado para gestionar la organización y modificar los niveles de acceso y roles de todos los usuarios.",
};

export default function RolesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { miembros, updateMiembroRol } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [selected, setSelected] = useState<Miembro | null>(null);
  const [selectedRol, setSelectedRol] = useState<Rol>("Lector");

  const handleOpen = (m: Miembro) => {
    Haptics.selectionAsync();
    setSelected(m);
    setSelectedRol(m.rol);
  };

  const handleSave = () => {
    if (!selected) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateMiembroRol(selected.id, selectedRol);
    setSelected(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Roles y permisos</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.list, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {miembros.map((m, idx) => (
            <TouchableOpacity
              key={m.id}
              onPress={() => handleOpen(m)}
              style={[styles.row, idx < miembros.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
            >
              <Text style={[styles.nombre, { color: colors.foreground }]}>{m.nombre}</Text>
              <View style={styles.rowRight}>
                <Text style={[styles.rol, { color: colors.mutedForeground }]}>{m.rol}</Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal visible={selected !== null} transparent animationType="slide">
        <View style={styles.overlay}>
          <ScrollView style={[styles.modal, { backgroundColor: colors.card }]} contentContainerStyle={{ padding: 24, gap: 16 }}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{selected?.nombre}</Text>
            {ROLES.map((rol) => (
              <TouchableOpacity
                key={rol}
                style={styles.rolOption}
                onPress={() => { Haptics.selectionAsync(); setSelectedRol(rol); }}
              >
                <View style={[styles.radio, { borderColor: colors.border }]}>
                  {selectedRol === rol && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[styles.rolLabel, { color: colors.foreground }]}>{rol}</Text>
                  <Text style={[styles.rolDesc, { color: colors.mutedForeground }]}>{ROL_DESC[rol]}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.eliminarBtn}>
              <Text style={[styles.eliminarText, { color: colors.critical }]}>Eliminar usuario</Text>
            </TouchableOpacity>
            <View style={styles.actions}>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => setSelected(null)}>
                <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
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
  list: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14 },
  nombre: { fontFamily: "Inter_500Medium", fontSize: 15 },
  rowRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  rol: { fontFamily: "Inter_400Regular", fontSize: 14 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modal: { maxHeight: "85%", borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  rolOption: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center", marginTop: 2 },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  rolLabel: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  rolDesc: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 18 },
  eliminarBtn: { paddingVertical: 6 },
  eliminarText: { fontFamily: "Inter_500Medium", fontSize: 14 },
  actions: { flexDirection: "row", gap: 10 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  cancelText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  saveBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  saveBtnText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
