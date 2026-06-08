import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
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

function getStockColor(pct: number, colors: ReturnType<typeof useColors>) {
  if (pct <= 0.15) return colors.stockRed;
  if (pct <= 0.35) return colors.stockYellow;
  return colors.stockGreen;
}

export default function StockScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { stock } = useApp();
  const [tab, setTab] = useState<"fertilizante" | "fitosanitario">("fertilizante");

  const filtered = stock.filter((s) => s.categoria === tab);
  const criticos = stock.filter((s) => s.cantidad / Math.max(s.maximo, 1) <= 0.15).length;
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12 }]}>
        <View style={styles.headerContent}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>LH</Text>
          </View>
          <Text style={styles.headerTitle}>La Hache Polo Club</Text>
        </View>
        <View style={styles.tabs}>
          {(["fertilizante", "fitosanitario"] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === "fertilizante" ? "Fertilizantes" : "Fitosanitarios"}
              </Text>
            </TouchableOpacity>
          ))}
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
        <View style={styles.stockHeader}>
          <Text style={[styles.stockTitle, { color: colors.foreground }]}>Stock de insumos</Text>
          {criticos > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.critical }]}>
              <Text style={styles.badgeText}>{criticos} crítico{criticos > 1 ? "s" : ""}</Text>
            </View>
          )}
        </View>

        {filtered.map((item) => {
          const pct = Math.min(1, item.cantidad / Math.max(item.maximo, 1));
          const barColor = getStockColor(pct, colors);
          const isCritical = pct <= 0.15;
          return (
            <View
              key={item.id}
              style={[styles.stockItem, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.stockRow}>
                <Text style={[styles.stockName, { color: colors.foreground }]}>{item.nombre}</Text>
                <View style={styles.stockQtyRow}>
                  {isCritical && (
                    <View style={[styles.criticalBadge, { backgroundColor: colors.critical + "20" }]}>
                      <Text style={[styles.criticalText, { color: colors.critical }]}>sin stock</Text>
                    </View>
                  )}
                  <Text style={[styles.stockQty, { color: isCritical ? colors.critical : colors.mutedForeground }]}>
                    {item.cantidad}{item.unidad}
                  </Text>
                </View>
              </View>
              <View style={[styles.progressBg, { backgroundColor: colors.muted }]}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${pct * 100}%` as any, backgroundColor: barColor },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 0 },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 14,
    gap: 10,
  },
  logoCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 13 },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 16 },
  tabs: { flexDirection: "row", paddingHorizontal: 18 },
  tabBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabBtnActive: { borderBottomColor: "#FFFFFF" },
  tabText: { color: "rgba(255,255,255,0.65)", fontFamily: "Inter_500Medium", fontSize: 14 },
  tabTextActive: { color: "#FFFFFF" },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 10 },
  stockHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  stockTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  badgeText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 12 },
  stockItem: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  stockRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stockName: { fontFamily: "Inter_500Medium", fontSize: 14, flex: 1 },
  stockQtyRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  criticalBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  criticalText: { fontFamily: "Inter_600SemiBold", fontSize: 11 },
  stockQty: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  progressBg: { height: 5, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: 5, borderRadius: 4 },
});
