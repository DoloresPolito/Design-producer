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
import { useColors } from "@/hooks/useColors";

const USO_DATA = [
  { label: "Ago", value: 95 },
  { label: "Sep", value: 120 },
  { label: "Oct", value: 165 },
  { label: "Nov", value: 145 },
  { label: "Dic", value: 80 },
];

const BREAKDOWN = [
  { label: "254 chukkers de desgaste alto" },
  { label: "195 chukkers de desgaste intermedio" },
  { label: "195 chukkers de desgaste bajo" },
  { label: "311 chukkers fueron de practicas" },
];

export default function UsoScreen() {
  const { canchaId, nombre } = useLocalSearchParams<{ canchaId: string; nombre?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const chartWidth = width - 32;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Historial de la cancha</Text>
            <Text style={styles.headerSub}>{nombre ?? `Cancha ${canchaId}`}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 100 : 80 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.topRow}>
            <Text style={[styles.bigNum, { color: colors.foreground }]}>784 chukkers</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/historial/comparacion", params: { canchaId } })}>
              <Text style={[styles.verMas, { color: colors.primary }]}>Ver más</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.compare, { color: colors.stockGreen }]}>+25 % más que el 2024</Text>

          <View style={[styles.divider, { borderTopColor: colors.border }]} />

          {BREAKDOWN.map((b) => (
            <Text key={b.label} style={[styles.breakdown, { color: colors.mutedForeground }]}>{b.label}</Text>
          ))}

          <View style={[styles.chartSection, { borderTopColor: colors.border }]}>
            <Text style={[styles.chartLabel, { color: colors.mutedForeground }]}>Uso</Text>
            <LineChart
              datasets={[{ data: USO_DATA, color: colors.primary }]}
              width={chartWidth - 32}
              height={160}
              textColor={colors.mutedForeground}
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.compareBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push({ pathname: "/historial/comparacion", params: { canchaId } })}
        >
          <Text style={styles.compareBtnText}>Comparar</Text>
        </TouchableOpacity>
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
  content: { padding: 16 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 6 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bigNum: { fontFamily: "Inter_700Bold", fontSize: 26 },
  verMas: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  compare: { fontFamily: "Inter_400Regular", fontSize: 14 },
  divider: { borderTopWidth: 1, marginVertical: 10 },
  breakdown: { fontFamily: "Inter_400Regular", fontSize: 13, paddingVertical: 2 },
  chartSection: { borderTopWidth: 1, marginTop: 16, paddingTop: 16, gap: 6 },
  chartLabel: { fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  compareBtn: { paddingVertical: 16, borderRadius: 14, alignItems: "center" },
  compareBtnText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 16 },
});
