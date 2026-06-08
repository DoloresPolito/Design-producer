import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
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

const MESES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const MESES_FULL = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DIAS_HEADER = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function buildCalendar(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);
  return cells;
}

export default function MiClubScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { canchas, canchaSeleccionadaId, setCanchaSeleccionada, addEspacio, getActividadesByCancha } = useApp();

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const calendar = useMemo(() => buildCalendar(year, month), [year, month]);

  const canchaActual = canchas.find((c) => c.id === canchaSeleccionadaId);

  const actividadesMes = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    return getActividadesByCancha(canchaSeleccionadaId, prefix);
  }, [canchaSeleccionadaId, year, month, getActividadesByCancha]);

  const actividadesPorDia = useMemo(() => {
    const map: Record<number, string[]> = {};
    for (const act of actividadesMes) {
      const d = parseInt(act.fecha.slice(8, 10));
      if (!map[d]) map[d] = [];
      map[d].push(act.tipo);
    }
    return map;
  }, [actividadesMes]);

  const isToday = (d: number | null) =>
    d !== null && d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const isSelected = (d: number | null) => d !== null && d === selectedDay;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleAddCancha = () => {
    Haptics.selectionAsync();
    addEspacio({ nombre: `Cancha ${canchas.length + 1}`, tipo: "Cancha", medidas: "", suelo: "", orientacion: "" });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12 }]}>
        <View style={styles.headerContent}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>LH</Text>
          </View>
          <Text style={styles.headerTitle}>La Hache Polo Club</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.canchasTabs}>
          {canchas.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => { Haptics.selectionAsync(); setCanchaSeleccionada(c.id); setSelectedDay(null); }}
              style={[styles.canchaTab, canchaSeleccionadaId === c.id && styles.canchaTabActive]}
            >
              <Text style={[styles.canchaTabText, canchaSeleccionadaId === c.id && styles.canchaTabTextActive]}>
                {c.nombre}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity onPress={handleAddCancha} style={styles.addCanchaBtn}>
            <Feather name="plus" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 100 : 80 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {canchaActual && (
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
              Sobre {canchaActual.nombre}
            </Text>
            <View style={styles.infoRow}>
              {canchaActual.medidas ? (
                <View style={styles.infoItem}>
                  <Feather name="maximize-2" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>{canchaActual.medidas}</Text>
                </View>
              ) : null}
              {canchaActual.suelo ? (
                <View style={styles.infoItem}>
                  <Feather name="layers" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>{canchaActual.suelo}</Text>
                </View>
              ) : null}
              {canchaActual.orientacion ? (
                <View style={styles.infoItem}>
                  <Feather name="sun" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>{canchaActual.orientacion}</Text>
                </View>
              ) : null}
              {!canchaActual.medidas && !canchaActual.suelo && !canchaActual.orientacion && (
                <TouchableOpacity
                  onPress={() => router.push("/menu/organizacion/espacios")}
                  style={styles.configBtn}
                >
                  <Feather name="settings" size={14} color={colors.primary} />
                  <Text style={[styles.configText, { color: colors.primary }]}>Configurar espacio</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        <View style={[styles.calendarCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.calNav}>
            <TouchableOpacity
              onPress={() => { Haptics.selectionAsync(); setSelectedDay(null); if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); }}
              style={styles.calNavBtn}
            >
              <Feather name="chevron-left" size={20} color={colors.foreground} />
            </TouchableOpacity>
            <View style={styles.calNavCenter}>
              <Text style={[styles.calMonth, { color: colors.foreground }]}>{MESES[month]}</Text>
              <Text style={[styles.calYear, { color: colors.foreground }]}>{year}</Text>
            </View>
            <TouchableOpacity
              onPress={() => { Haptics.selectionAsync(); setSelectedDay(null); if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); }}
              style={styles.calNavBtn}
            >
              <Feather name="chevron-right" size={20} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          <View style={styles.calDaysRow}>
            {DIAS_HEADER.map((d) => (
              <Text key={d} style={[styles.calDayHeader, { color: colors.mutedForeground }]}>{d}</Text>
            ))}
          </View>

          <View style={styles.calGrid}>
            {calendar.map((day, idx) => {
              const hasAct = day !== null && (actividadesPorDia[day]?.length ?? 0) > 0;
              const todayCell = isToday(day);
              const selCell = isSelected(day);
              return (
                <View key={idx} style={styles.calCell}>
                  {day !== null ? (
                    <TouchableOpacity
                      style={[
                        styles.calDay,
                        todayCell && !selCell && { backgroundColor: colors.primary + "20" },
                        selCell && { backgroundColor: colors.primary },
                      ]}
                      onPress={() => { Haptics.selectionAsync(); setSelectedDay(selCell ? null : day); }}
                    >
                      <Text style={[styles.calDayNum, { color: selCell ? "#FFFFFF" : colors.foreground }, todayCell && !selCell && { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
                        {day}
                      </Text>
                      {hasAct && <View style={[styles.actDot, { backgroundColor: selCell ? "#FFFFFF" : colors.primary }]} />}
                    </TouchableOpacity>
                  ) : <View style={styles.calDay} />}
                </View>
              );
            })}
          </View>
        </View>

        {selectedDay !== null && (
          <View style={[styles.dailyReport, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.dailyReportTitle, { color: colors.foreground }]}>Reporte diario</Text>
            <Text style={[styles.dailyReportDate, { color: colors.mutedForeground }]}>
              {selectedDay} de {MESES_FULL[month]} {year}
            </Text>
            {actividadesMes.filter((a) => parseInt(a.fecha.slice(8, 10)) === selectedDay).map((act) => (
              <View key={act.id} style={styles.reportItem}>
                <Text style={[styles.reportItemTipo, { color: colors.foreground }]}>
                  {act.subtipo.charAt(0).toUpperCase() + act.subtipo.slice(1)}
                </Text>
                {act.valor ? <Text style={[styles.reportItemDetalle, { color: colors.mutedForeground }]}>{act.valor}</Text> : null}
              </View>
            ))}
            {actividadesMes.filter((a) => parseInt(a.fecha.slice(8, 10)) === selectedDay).length === 0 && (
              <Text style={[styles.emptyDay, { color: colors.mutedForeground }]}>Sin actividades registradas</Text>
            )}
          </View>
        )}

        <TouchableOpacity
          style={[styles.linkBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push(`/historial/${canchaSeleccionadaId}`)}
        >
          <Text style={[styles.linkBtnText, { color: colors.foreground }]}>Historial de la cancha</Text>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.linkBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/reportes")}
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
  header: { paddingBottom: 0 },
  headerContent: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingBottom: 14, gap: 10 },
  logoCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  logoText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 13 },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 16 },
  canchasTabs: { flexDirection: "row", paddingHorizontal: 14, paddingBottom: 14, gap: 6, alignItems: "center" },
  canchaTab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.15)" },
  canchaTabActive: { backgroundColor: "#FFFFFF" },
  canchaTabText: { color: "rgba(255,255,255,0.85)", fontFamily: "Inter_500Medium", fontSize: 13 },
  canchaTabTextActive: { color: "#1B4D2E" },
  addCanchaBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  scroll: { flex: 1 },
  scrollContent: { padding: 14, gap: 12 },
  infoCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  infoLabel: { fontFamily: "Inter_500Medium", fontSize: 13 },
  infoRow: { flexDirection: "row", gap: 16, flexWrap: "wrap" },
  infoItem: { flexDirection: "row", alignItems: "flex-start", gap: 5, flex: 1, minWidth: 80 },
  infoValue: { fontFamily: "Inter_500Medium", fontSize: 12, flex: 1 },
  configBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  configText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  calendarCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  calNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  calNavBtn: { padding: 4 },
  calNavCenter: { flexDirection: "row", gap: 8, alignItems: "center" },
  calMonth: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  calYear: { fontFamily: "Inter_400Regular", fontSize: 14 },
  calDaysRow: { flexDirection: "row", justifyContent: "space-around" },
  calDayHeader: { fontFamily: "Inter_500Medium", fontSize: 11, width: 34, textAlign: "center" },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calCell: { width: `${100 / 7}%`, alignItems: "center", marginBottom: 4 },
  calDay: { width: 34, height: 38, borderRadius: 8, alignItems: "center", justifyContent: "center", gap: 2 },
  calDayNum: { fontFamily: "Inter_400Regular", fontSize: 13 },
  actDot: { width: 4, height: 4, borderRadius: 2 },
  dailyReport: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 4 },
  dailyReportTitle: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  dailyReportDate: { fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 4 },
  reportItem: { paddingVertical: 6, borderTopWidth: 1, borderTopColor: "rgba(0,0,0,0.05)" },
  reportItemTipo: { fontFamily: "Inter_600SemiBold", fontSize: 18 },
  reportItemDetalle: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  emptyDay: { fontFamily: "Inter_400Regular", fontSize: 14, paddingVertical: 8 },
  linkBtn: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: 14, borderWidth: 1 },
  linkBtnText: { fontFamily: "Inter_500Medium", fontSize: 15 },
});
