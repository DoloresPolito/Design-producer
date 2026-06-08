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

const LLUVIA_DATA = [
  { label: "Ago", value: 55 },
  { label: "Sep", value: 76 },
  { label: "Oct", value: 154 },
  { label: "Nov", value: 42 },
  { label: "Dic", value: 15 },
];

const MONTHLY = [
  { mes: "octubre", valor: 154 },
  { mes: "septiembre", valor: 76 },
  { mes: "agosto", valor: 55 },
];

export default function LluviaScreen() {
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
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Historial de lluvia</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.bigNum, { color: colors.foreground }]}>342 mm de lluvia</Text>
          <Text style={[styles.compare, { color: colors.stockGreen }]}>+25 % más que el 2024</Text>

          <View style={styles.monthList}>
            {MONTHLY.map((m) => (
              <Text key={m.mes} style={[styles.monthRow, { color: colors.mutedForeground }]}>
                {m.valor} milímetros en {m.mes}
              </Text>
            ))}
          </View>

          <View style={[styles.chartSection, { borderTopColor: colors.border }]}>
            <Text style={[styles.chartLabel, { color: colors.mutedForeground }]}>Lluvia</Text>
            <LineChart
              datasets={[{ data: LLUVIA_DATA, color: colors.primary }]}
              width={chartWidth - 32}
              height={160}
              textColor={colors.mutedForeground}
            />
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
  content: { padding: 16, gap: 14 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 6 },
  bigNum: { fontFamily: "Inter_700Bold", fontSize: 26 },
  compare: { fontFamily: "Inter_400Regular", fontSize: 14 },
  monthList: { marginTop: 6, gap: 2 },
  monthRow: { fontFamily: "Inter_400Regular", fontSize: 13 },
  chartSection: { borderTopWidth: 1, marginTop: 16, paddingTop: 16, gap: 6 },
  chartLabel: { fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
});
