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

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type Org = {
  id: string;
  nombre: string;
  color: string;
  initials: string;
  logoChar: string;
};

const DEFAULT_ORGS: Org[] = [
  { id: "1", nombre: "La Hache Polo Club", color: "#1B4D2E", initials: "LH", logoChar: "Ħ" },
  { id: "2", nombre: "La Dolfina Polo Club", color: "#1B4D2E", initials: "LD", logoChar: "Ð" },
  { id: "3", nombre: "La Agueda", color: "#8B1A1A", initials: "LA", logoChar: "LA" },
];

export default function OrganizacionesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { activeOrgId, setActiveOrg } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [orgs, setOrgs] = useState<Org[]>(DEFAULT_ORGS);
  const [leaving, setLeaving] = useState<Org | null>(null);

  const handleLeave = () => {
    if (!leaving) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setOrgs((prev) => prev.filter((o) => o.id !== leaving.id));
    if (activeOrgId === leaving.id && orgs.length > 1) {
      const remaining = orgs.filter((o) => o.id !== leaving.id);
      setActiveOrg(remaining[0].id);
    }
    setLeaving(null);
  };

  const handleSwitch = (org: Org) => {
    if (org.id === activeOrgId) return;
    Haptics.selectionAsync();
    setActiveOrg(org.id);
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
            <Text style={styles.headerSub}>Mis organizaciones</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.list, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {orgs.map((org, idx) => {
            const isActive = org.id === activeOrgId;
            return (
              <TouchableOpacity
                key={org.id}
                style={[styles.row, idx < orgs.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
                onPress={() => handleSwitch(org)}
                activeOpacity={0.7}
              >
                <View style={[styles.orgIcon, { backgroundColor: org.color }]}>
                  <Text style={styles.orgIconText}>{org.logoChar}</Text>
                </View>
                <Text style={[styles.orgName, { color: colors.foreground }]}>{org.nombre}</Text>
                {isActive && (
                  <View style={[styles.activeBadge, { backgroundColor: colors.primary }]}>
                    <Text style={styles.activeBadgeText}>Activa</Text>
                  </View>
                )}
                <TouchableOpacity
                  onPress={() => { Haptics.selectionAsync(); setLeaving(org); }}
                  style={[styles.removeBtn, { backgroundColor: colors.muted }]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Feather name="x" size={14} color={colors.mutedForeground} />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={[styles.addRow, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <View style={[styles.addIcon, { borderColor: colors.border }]}>
              <Feather name="plus" size={16} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.addLabel, { color: colors.mutedForeground }]}>Agregar organización</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          Tocá una organización para cambiar a ella.
        </Text>
      </ScrollView>

      <Modal visible={leaving !== null} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.dialog, { backgroundColor: colors.card }]}>
            <Text style={[styles.dialogTitle, { color: colors.foreground }]}>
              ¿Confirmás que deseas salir de {"\n"}{leaving?.nombre}?
            </Text>
            <Text style={[styles.dialogBody, { color: colors.mutedForeground }]}>
              Al salir, perderás de forma inmediata el acceso a toda la información y gestión de esta organización. Tendrás que ser invitado nuevamente por un administrador para recuperar el acceso.
            </Text>
            <TouchableOpacity style={[styles.leaveBtn, { borderColor: colors.border }]} onPress={handleLeave}>
              <Text style={[styles.leaveBtnText, { color: colors.foreground }]}>Sí, salir</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.primary }]} onPress={() => setLeaving(null)}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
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
  content: { padding: 16, gap: 12 },
  list: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  orgIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  orgIconText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 13 },
  orgName: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 15 },
  activeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  activeBadgeText: { color: "#FFFFFF", fontFamily: "Inter_500Medium", fontSize: 11 },
  removeBtn: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  addRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  addIcon: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  addLabel: { fontFamily: "Inter_400Regular", fontSize: 15 },
  hint: { fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center", paddingHorizontal: 20 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center", padding: 24 },
  dialog: { borderRadius: 18, padding: 24, gap: 14, width: "100%", maxWidth: 360 },
  dialogTitle: { fontFamily: "Inter_700Bold", fontSize: 17, textAlign: "center", lineHeight: 24 },
  dialogBody: { fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center", lineHeight: 20 },
  leaveBtn: { paddingVertical: 14, borderRadius: 12, alignItems: "center", borderWidth: 1 },
  leaveBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  cancelBtn: { paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  cancelBtnText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
