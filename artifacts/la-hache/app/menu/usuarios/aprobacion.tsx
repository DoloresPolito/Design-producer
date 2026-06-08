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

import { useApp, type Pendiente, type Rol } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const ROLES: Rol[] = ["Lector", "Editor", "Administrador", "Supervisor"];

const ROL_DESC: Record<Rol, string> = {
  Lector: "Permite visualizar toda la información del club y los reportes para mantenerse informado, pero no tiene permisos para cargar datos ni realizar modificaciones en el sistema.",
  Editor: "Habilitado para la carga y edición de datos operativos del día a día (clima, stock, canchas). No tiene acceso a reportes semanales ni a la gestión de otros usuarios.",
  Administrador: "Puede controlar sobre la carga de datos y acceso total a reportes semanales, mensuales y anuales. Puede supervisar toda la información, pero no tiene permisos para cambiar los roles de otros miembros.",
  Supervisor: "Es el máximo nivel de autoridad. Además de tener acceso a toda la información y reportes, es el único habilitado para gestionar la organización y modificar los niveles de acceso y roles de todos los usuarios.",
};

export default function AprobacionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { pendientes, aprobarPendiente, rechazarPendiente } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [approving, setApproving] = useState<Pendiente | null>(null);
  const [selectedRol, setSelectedRol] = useState<Rol>("Editor");
  const [recentlyApproved, setRecentlyApproved] = useState<Array<{ nombre: string; rol: Rol }>>([]);

  const handleApprove = () => {
    if (!approving) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    aprobarPendiente(approving.id, selectedRol);
    setRecentlyApproved((prev) => [...prev, { nombre: approving.nombre, rol: selectedRol }]);
    setApproving(null);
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
            <Text style={styles.headerSub}>Aprobación de miembros</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {pendientes.length === 0 && recentlyApproved.length === 0 && (
          <View style={styles.empty}>
            <Feather name="user-check" size={36} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Sin solicitudes pendientes</Text>
          </View>
        )}
        {pendientes.map((p, idx) => (
          <View key={p.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.nombre, { color: colors.foreground }]}>
              {p.nombre} desea unirse.
            </Text>
            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => { Haptics.selectionAsync(); setApproving(p); setSelectedRol("Editor"); }}
                style={[styles.actionBtn, { backgroundColor: colors.secondary }]}
              >
                <Feather name="check" size={18} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => { Haptics.selectionAsync(); rechazarPendiente(p.id); }}
                style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]}
              >
                <Feather name="x" size={18} color={colors.critical} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
        {recentlyApproved.map((a, idx) => (
          <View key={idx} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View>
              <Text style={[styles.nombre, { color: colors.foreground }]}>{a.nombre} se unió.</Text>
              <Text style={[styles.rolText, { color: colors.mutedForeground }]}>{a.rol}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={approving !== null} transparent animationType="slide">
        <View style={styles.overlay}>
          <ScrollView style={[styles.modal, { backgroundColor: colors.card }]} contentContainerStyle={{ padding: 24, gap: 16 }}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{approving?.nombre}</Text>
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
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => setApproving(null)}>
                <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.approveBtn, { backgroundColor: colors.primary }]} onPress={handleApprove}>
                <Text style={styles.approveBtnText}>Aprobar</Text>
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
  content: { padding: 14, gap: 10 },
  empty: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: 14, borderWidth: 1 },
  nombre: { fontFamily: "Inter_500Medium", fontSize: 15, flex: 1 },
  rolText: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  actions: { flexDirection: "row", gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modal: { maxHeight: "85%", borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  rolOption: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center", marginTop: 2 },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  rolLabel: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  rolDesc: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 18 },
  modalActions: { flexDirection: "row", gap: 10 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  cancelText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  approveBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  approveBtnText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
