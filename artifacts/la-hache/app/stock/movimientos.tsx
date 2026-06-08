import { Feather } from "@expo/vector-icons";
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

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (hours < 1) return "Hace un momento";
  if (hours < 24) return `Hace ${hours} hs`;
  if (days === 1) return "Hace 1 día";
  return `Hace ${days} días`;
}

export default function MovimientosScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { movimientos } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Movimientos</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 80 : 40 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {movimientos.length === 0 && (
          <View style={styles.empty}>
            <Feather name="inbox" size={36} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Sin movimientos registrados
            </Text>
          </View>
        )}
        {movimientos.map((mov, idx) => (
          <View
            key={mov.id}
            style={[
              styles.movItem,
              idx < movimientos.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
            ]}
          >
            <Text style={[styles.movDesc, { color: colors.foreground }]}>{mov.descripcion}</Text>
            {mov.detalle ? (
              <Text style={[styles.movDetalle, { color: colors.mutedForeground }]}>{mov.detalle}</Text>
            ) : (
              <Text style={[styles.movDetalle, { color: colors.mutedForeground }]}>{timeAgo(mov.fecha)}</Text>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 16 },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 16 },
  headerSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { paddingVertical: 8 },
  movItem: { paddingHorizontal: 18, paddingVertical: 16 },
  movDesc: { fontFamily: "Inter_500Medium", fontSize: 15, lineHeight: 22 },
  movDetalle: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  empty: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14 },
});
