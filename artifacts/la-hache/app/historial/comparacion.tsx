import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LineChart } from "@/components/LineChart";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CANCHA_COLORS = ["#1B4D2E", "#2196F3", "#F44336", "#FF9800", "#9C27B0"];

const COMPARISON_DATA = [
  {
    label: "Cancha 1",
    chukkers: 784,
    data: [
      { label: "Ago", value: 95 },
      { label: "Sep", value: 120 },
      { label: "Oct", value: 165 },
      { label: "Nov", value: 145 },
      { label: "Dic", value: 80 },
    ],
  },
  {
    label: "Cancha 2",
    chukkers: 459,
    data: [
      { label: "Ago", value: 60 },
      { label: "Sep", value: 80 },
      { label: "Oct", value: 110 },
      { label: "Nov", value: 85 },
      { label: "Dic", value: 50 },
    ],
  },
  {
    label: "Cancha 3",
    chukkers: 310,
    data: [
      { label: "Ago", value: 40 },
      { label: "Sep", value: 55 },
      { label: "Oct", value: 85 },
      { label: "Nov", value: 70 },
      { label: "Dic", value: 35 },
    ],
  },
];

export default function ComparacionScreen() {
  const { canchaId } = useLocalSearchParams<{ canchaId: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { canchas } = useApp();
  const { width } = useWindowDimensions();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const chartWidth = width - 32;

  const datasets = COMPARISON_DATA.map((d, i) => ({
    data: d.data,
    color: CANCHA_COLORS[i],
    label: d.label,
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Historial de la cancha</Text>
            <Text style={styles.headerSub}>Comparación</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Comparación</Text>

          {COMPARISON_DATA.map((c, i) => (
            <View key={c.label} style={styles.compRow}>
              <View style={[styles.colorDot, { backgroundColor: CANCHA_COLORS[i] }]} />
              <View style={styles.compInfo}>
                <Text style={[styles.compChukkers, { color: colors.foreground }]}>{c.chukkers} chukkers</Text>
                <Text style={[styles.compLabel, { color: colors.mutedForeground }]}>{c.label}</Text>
              </View>
            </View>
          ))}

          <View style={[styles.chartSection, { borderTopColor: colors.border }]}>
            <Text style={[styles.chartLabel, { color: colors.mutedForeground }]}>Uso</Text>
            <LineChart
              datasets={datasets}
              width={chartWidth - 32}
              height={180}
              textColor={colors.mutedForeground}
            />
          </View>

          <View style={[styles.legend, { borderTopColor: colors.border }]}>
            {COMPARISON_DATA.map((c, i) => (
              <View key={c.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: CANCHA_COLORS[i] }]} />
                <Text style={[styles.legendText, { color: colors.mutedForeground }]}>{c.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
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
  content: { padding: 16 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 8 },
  sectionTitle: { fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  compRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  compInfo: {},
  compChukkers: { fontFamily: "Inter_700Bold", fontSize: 22 },
  compLabel: { fontFamily: "Inter_400Regular", fontSize: 13 },
  chartSection: { borderTopWidth: 1, marginTop: 8, paddingTop: 16, gap: 6 },
  chartLabel: { fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  legend: { flexDirection: "row", gap: 16, flexWrap: "wrap", borderTopWidth: 1, paddingTop: 12, marginTop: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontFamily: "Inter_400Regular", fontSize: 12 },
});
