import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getInitials, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const MENU_ITEMS: Array<{
  id: string;
  label: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  route: string;
}> = [
  { id: "org", label: "Tu organización", icon: "home", route: "/menu/organizacion" },
  { id: "users", label: "Gestión de usuarios", icon: "users", route: "/menu/usuarios" },
  { id: "stock", label: "Stock", icon: "package", route: "/menu/stock" },
  { id: "cuenta", label: "Tu cuenta", icon: "user", route: "/menu/cuenta" },
  { id: "about", label: "Acerca de la app", icon: "info", route: "/menu/acerca" },
];

export default function MenuScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { miembros, pendientes } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const yo = miembros.find((m) => m.esTu);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12 }]}>
        <View style={styles.headerContent}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{yo ? getInitials(yo.nombre) : "FM"}</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>{yo?.rol ?? "Supervisor"}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 100 : 80 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.menuList, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {MENU_ITEMS.map((item, idx) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => { Haptics.selectionAsync(); router.push(item.route as any); }}
              style={[
                styles.menuItem,
                idx < MENU_ITEMS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
            >
              <View style={styles.menuItemLeft}>
                <Feather name={item.icon} size={18} color={colors.foreground} />
                <Text style={[styles.menuLabel, { color: colors.foreground }]}>{item.label}</Text>
              </View>
              <View style={styles.menuRight}>
                {item.id === "users" && pendientes.length > 0 && (
                  <View style={[styles.badge, { backgroundColor: colors.critical }]}>
                    <Text style={styles.badgeText}>{pendientes.length}</Text>
                  </View>
                )}
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }}
          style={styles.logoutBtn}
        >
          <Text style={[styles.logoutText, { color: colors.critical }]}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 20 },
  headerContent: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, gap: 12 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 15 },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 16 },
  headerSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 18 },
  menuList: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  menuItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 16 },
  menuItemLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  menuLabel: { fontFamily: "Inter_400Regular", fontSize: 15 },
  badge: { width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 11 },
  logoutBtn: { marginTop: 28, alignItems: "center", paddingVertical: 14 },
  logoutText: { fontFamily: "Inter_500Medium", fontSize: 15 },
});
