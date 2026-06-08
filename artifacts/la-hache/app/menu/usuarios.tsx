import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function UsuariosScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { pendientes } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const items = [
    { id: "roles", label: "Roles y permisos", route: "/menu/usuarios/roles" },
    { id: "aprobacion", label: "Aprobación de miembros", badge: pendientes.length, route: "/menu/usuarios/aprobacion" },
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
            <Text style={styles.headerSub}>Gestión de usuarios</Text>
          </View>
        </View>
      </View>

      <View style={{ padding: 16 }}>
        <View style={[styles.list, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {items.map((item, idx) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => { Haptics.selectionAsync(); router.push(item.route as any); }}
              style={[styles.row, idx < items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
            >
              <Text style={[styles.label, { color: colors.foreground }]}>{item.label}</Text>
              <View style={styles.rowRight}>
              {item.badge && item.badge > 0 && (
  <View style={[styles.badge, { backgroundColor: colors.critical }]}>
    <Text style={styles.badgeText}>{item.badge}</Text>
  </View>
)}
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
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
  list: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 16 },
  rowRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { fontFamily: "Inter_400Regular", fontSize: 15 },
  badge: { width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 11 },
});
