import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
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

const DIAS_HEADER = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];
const MESES = [
  "Enero","Febrero","Marzo","Abril","Mayo","Junio",
  "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre",
];

const TIPO_COLORS: Record<string, string> = {
  laboreo: "#4CAF50",
  uso: "#2196F3",
  clima: "#9E9E9E",
};

function buildCalendar(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  const cells: (number | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);
  return cells;
}

export default function CanchaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { canchas, getActividadesByCancha } = useApp();

  const cancha = canchas.find((c) => c.id === id);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const calendar = useMemo(() => buildCalendar(year, month), [year, month]);

  const actividadesMes = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    return getActividadesByCancha(id ?? "", prefix);
  }, [id, year, month, getActividadesByCancha]);

  const actividadesPorDia = useMemo(() => {
    const map: Record<number, string[]> = {};
    for (const act of actividadesMes) {
      const d = parseInt(act.fecha.slice(8, 10));
      if (!map[d]) map[d] = [];
      map[d].push(act.tipo);
    }
    return map;
  }, [actividadesMes]);

  const isToday = (day: number | null) =>
    day !== null &&
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  const prevMonth = () => {
    Haptics.selectionAsync();
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  };

  const nextMonth = () => {
    Haptics.selectionAsync();
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{cancha?.nombre ?? `Cancha ${id}`}</Text>
            <Text style={styles.headerSub}>Historial de actividades</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 60 : 30 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Sobre {cancha?.nombre ?? `Cancha ${id}`}</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Feather name="maximize-2" size={14} color={colors.mutedForeground} />
              <Text style={[styles.infoValue, { color: colors.foreground }]}>270m × 145m</Text>
            </View>
            <View style={styles.infoItem}>
              <Feather name="layers" size={14} color={colors.mutedForeground} />
              <Text style={[styles.infoValue, { color: colors.foreground }]}>Bermuda</Text>
            </View>
            <View style={styles.infoItem}>
              <Feather name="cloud" size={14} color={colors.mutedForeground} />
              <Text style={[styles.infoValue, { color: colors.foreground }]}>24°C</Text>
            </View>
          </View>
        </View>

        <View style={[styles.calendarCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.calNav}>
            <TouchableOpacity onPress={prevMonth} style={styles.calNavBtn}>
              <Feather name="chevron-left" size={20} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.calTitle, { color: colors.foreground }]}>
              {MESES[month]} {year}
            </Text>
            <TouchableOpacity onPress={nextMonth} style={styles.calNavBtn}>
              <Feather name="chevron-right" size={20} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          <View style={styles.calDaysHeader}>
            {DIAS_HEADER.map((d) => (
              <Text key={d} style={[styles.calDayHeader, { color: colors.mutedForeground }]}>{d}</Text>
            ))}
          </View>

          <View style={styles.calGrid}>
            {calendar.map((day, idx) => {
              const tipos = day !== null ? (actividadesPorDia[day] ?? []) : [];
              const hasActivity = tipos.length > 0;
              const todayCell = isToday(day);
              return (
                <View key={idx} style={styles.calCell}>
                  {day !== null ? (
                    <TouchableOpacity
                      style={[
                        styles.calDay,
                        todayCell && { backgroundColor: colors.primary },
                      ]}
                      onPress={() => {
                        if (hasActivity) {
                          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                          Alert.alert(
                            `${day} de ${MESES[month]}`,
                            `${tipos.length} actividad(es) registrada(s)`,
                          );
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.calDayNum,
                          { color: todayCell ? "#FFFFFF" : colors.foreground },
                        ]}
                      >
                        {day}
                      </Text>
                      {hasActivity && (
                        <View style={styles.dotRow}>
                          {tipos.slice(0, 3).map((tipo, i) => (
                            <View
                              key={i}
                              style={[
                                styles.actDot,
                                { backgroundColor: todayCell ? "#FFFFFF" : (TIPO_COLORS[tipo] ?? colors.primary) },
                              ]}
                            />
                          ))}
                        </View>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.calDay} />
                  )}
                </View>
              );
            })}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.linkBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => Alert.alert("Historial", "Próximamente disponible.")}
        >
          <Text style={[styles.linkBtnText, { color: colors.foreground }]}>Historial de la cancha</Text>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.linkBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => Alert.alert("Reportes", "Próximamente disponible.")}
        >
          <Text style={[styles.linkBtnText, { color: colors.foreground }]}>Reportes del club</Text>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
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
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: { flex: 1 },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 17 },
  headerSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 12 },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  infoLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  infoRow: { flexDirection: "row", gap: 18 },
  infoItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  infoValue: { fontFamily: "Inter_500Medium", fontSize: 13 },
  calendarCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  calNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  calNavBtn: { padding: 4 },
  calTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  calDaysHeader: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  calDayHeader: { fontFamily: "Inter_500Medium", fontSize: 12, width: 36, textAlign: "center" },
  calGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calCell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    marginBottom: 4,
  },
  calDay: {
    width: 36,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  calDayNum: { fontFamily: "Inter_400Regular", fontSize: 14 },
  dotRow: { flexDirection: "row", gap: 2 },
  actDot: { width: 4, height: 4, borderRadius: 2 },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  linkBtnText: { fontFamily: "Inter_500Medium", fontSize: 15 },
});
