import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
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

const SUBTIPO_LABELS: Record<string, string> = {
  practica: "Practica",
  torneo: "Torneo",
  taqueo: "Taqueo",
  partido: "Partido",
  exposicion: "Exposición",
  cortada: "Corte",
  fertilizacion: "Fertilizada",
  aireacion: "Aireación",
  riego: "Riego",
  vertido: "Vertido",
  franja: "Franja",
  balonada: "Balonada",
  lluvia: "Lluvia",
  helada: "Helada",
  viento_fuerte: "Viento fuerte",
  granizo: "Granizo",
  sequia: "Sequía",
  otro: "Otro",
};

function buildCalendar(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);
  return cells;
}

const YEARS = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - 2 + i);

export default function HistorialScreen() {
  const { canchaId } = useLocalSearchParams<{ canchaId: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { canchas, getActividadesByCancha } = useApp();

  const cancha = canchas.find((c) => c.id === canchaId);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const calendar = useMemo(() => buildCalendar(year, month), [year, month]);

  const actividadesMes = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    return getActividadesByCancha(canchaId ?? "", prefix);
  }, [canchaId, year, month, getActividadesByCancha]);

  const actividadesPorDia = useMemo(() => {
    const map: Record<number, string[]> = {};
    for (const act of actividadesMes) {
      const d = parseInt(act.fecha.slice(8, 10));
      if (!map[d]) map[d] = [];
      map[d].push(act.tipo);
    }
    return map;
  }, [actividadesMes]);

  const actividadesDelDia = useMemo(() => {
    if (selectedDay === null) return [];
    return actividadesMes.filter((a) => parseInt(a.fecha.slice(8, 10)) === selectedDay);
  }, [actividadesMes, selectedDay]);

  const isToday = (d: number | null) =>
    d !== null && d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const MOCK_MM = 342;
  const MOCK_CHUKKERS = 784;
  const MOCK_ARENADAS = 14;
  const MOCK_CORTES = 25;
  const MOCK_FUMIGADAS = 55;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Historial de la cancha</Text>
            <Text style={styles.headerSub}>{cancha?.nombre ?? `Cancha ${canchaId}`}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.calendarCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.calNav}>
            <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setSelectedDay(null); if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); }}>
              <Feather name="chevron-left" size={18} color={colors.foreground} />
            </TouchableOpacity>
            <View style={styles.calNavCenter}>
              <TouchableOpacity style={[styles.pickerBtn, { borderColor: colors.border }]} onPress={() => { setShowMonthPicker(!showMonthPicker); setShowYearPicker(false); }}>
                <Text style={[styles.pickerText, { color: colors.foreground }]}>{MESES[month]}</Text>
                <Feather name="chevron-down" size={13} color={colors.mutedForeground} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.pickerBtn, { borderColor: colors.border }]} onPress={() => { setShowYearPicker(!showYearPicker); setShowMonthPicker(false); }}>
                <Text style={[styles.pickerText, { color: colors.foreground }]}>{year}</Text>
                <Feather name="chevron-down" size={13} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setSelectedDay(null); if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); }}>
              <Feather name="chevron-right" size={18} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          {showMonthPicker && (
            <View style={[styles.pickerDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {MESES.map((m, idx) => (
                <TouchableOpacity key={m} style={[styles.pickerOption, idx < MESES.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
                  onPress={() => { Haptics.selectionAsync(); setMonth(idx); setShowMonthPicker(false); setSelectedDay(null); }}>
                  <Text style={[styles.pickerOptionText, { color: idx === month ? colors.primary : colors.foreground }]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {showYearPicker && (
            <View style={[styles.pickerDropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {YEARS.map((y) => (
                <TouchableOpacity key={y} style={[styles.pickerOption, { borderBottomWidth: 1, borderBottomColor: colors.border }]}
                  onPress={() => { Haptics.selectionAsync(); setYear(y); setShowYearPicker(false); setSelectedDay(null); }}>
                  <Text style={[styles.pickerOptionText, { color: y === year ? colors.primary : colors.foreground }]}>{y}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.calDaysRow}>
            {DIAS_HEADER.map((d) => <Text key={d} style={[styles.calDayHeader, { color: colors.mutedForeground }]}>{d}</Text>)}
          </View>

          <View style={styles.calGrid}>
            {calendar.map((day, idx) => {
              const hasAct = day !== null && (actividadesPorDia[day]?.length ?? 0) > 0;
              const todayCell = isToday(day);
              const selCell = day !== null && day === selectedDay;
              return (
                <View key={idx} style={styles.calCell}>
                  {day !== null ? (
                    <TouchableOpacity
                      style={[styles.calDay, todayCell && !selCell && { borderWidth: 1.5, borderColor: colors.primary }, selCell && { backgroundColor: colors.primary }]}
                      onPress={() => { Haptics.selectionAsync(); setSelectedDay(selCell ? null : day); setShowMonthPicker(false); setShowYearPicker(false); }}
                    >
                      <Text style={[styles.calDayNum, { color: selCell ? "#FFFFFF" : colors.foreground }, todayCell && !selCell && { color: colors.primary, fontFamily: "Inter_700Bold" }]}>{day}</Text>
                      {hasAct && <View style={[styles.actDot, { backgroundColor: selCell ? "#FFFFFF" : colors.primary }]} />}
                    </TouchableOpacity>
                  ) : <View style={styles.calDay} />}
                </View>
              );
            })}
          </View>
        </View>

        {selectedDay !== null && (
          <View style={[styles.reportCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.reportHeaderRow}>
              <Text style={[styles.reportTitle, { color: colors.mutedForeground }]}>Reporte diario</Text>
              <View style={styles.reportNav}>
                <TouchableOpacity style={styles.reportNavBtn} onPress={() => setSelectedDay((d) => (d && d > 1 ? d - 1 : d))}>
                  <Feather name="chevron-left" size={18} color={colors.mutedForeground} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.reportNavBtn} onPress={() => { const max = new Date(year, month + 1, 0).getDate(); setSelectedDay((d) => (d && d < max ? d + 1 : d)); }}>
                  <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={[styles.reportDate, { color: colors.mutedForeground }]}>{selectedDay} de {MESES_FULL[month]} {year}</Text>
            {actividadesDelDia.length === 0 ? (
              <Text style={[styles.emptyDay, { color: colors.mutedForeground }]}>Sin actividades registradas</Text>
            ) : (
              actividadesDelDia.map((act) => (
                <View key={act.id} style={[styles.reportItem, { borderTopColor: colors.border }]}>
                  <Text style={[styles.reportItemName, { color: colors.foreground }]}>{SUBTIPO_LABELS[act.subtipo] ?? act.subtipo}</Text>
                  {act.valor ? <Text style={[styles.reportItemSub, { color: colors.mutedForeground }]}>{act.valor}</Text> : null}
                </View>
              ))
            )}
          </View>
        )}

        <View style={[styles.statsSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={[styles.statRow, { borderBottomWidth: 1, borderBottomColor: colors.border }]}
            onPress={() => router.push({ pathname: "/historial/lluvia", params: { canchaId, nombre: cancha?.nombre } })}>
            <View style={styles.statInfo}>
              <Text style={[styles.statCategory, { color: colors.mutedForeground }]}>Lluvias</Text>
              <Text style={[styles.statBig, { color: colors.foreground }]}>{MOCK_MM} mm de lluvia</Text>
              <Text style={[styles.statSub, { color: colors.stockGreen }]}>+25 % más que el 2024</Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.statRow, { borderBottomWidth: 1, borderBottomColor: colors.border }]}
            onPress={() => router.push({ pathname: "/historial/uso", params: { canchaId, nombre: cancha?.nombre } })}>
            <View style={styles.statInfo}>
              <Text style={[styles.statCategory, { color: colors.mutedForeground }]}>Uso de la cancha</Text>
              <Text style={[styles.statBig, { color: colors.foreground }]}>{MOCK_CHUKKERS} chukkers</Text>
              <Text style={[styles.statSub, { color: colors.stockGreen }]}>+25 % más que el 2024</Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>

          <View style={styles.statRow}>
            <View style={styles.statInfo}>
              <Text style={[styles.statCategory, { color: colors.mutedForeground }]}>Laboreo de la cancha</Text>
              <View style={styles.laboreoList}>
                {[
                  { label: `${MOCK_ARENADAS} arenadas`, sub: "Última arenada 23 febrero" },
                  { label: `${MOCK_CORTES} cortes`, sub: "Último corte 23 febrero" },
                  { label: `${MOCK_FUMIGADAS} fumigadas`, sub: "Última fumigada 23 febrero" },
                ].map((item) => (
                  <View key={item.label} style={styles.laboreoItem}>
                    <Text style={[styles.statBig, { color: colors.foreground, fontSize: 18 }]}>{item.label}</Text>
                    <Text style={[styles.statSub, { color: colors.mutedForeground }]}>{item.sub}</Text>
                  </View>
                ))}
              </View>
            </View>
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
  scroll: { flex: 1 },
  scrollContent: { padding: 14, gap: 12 },
  calendarCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  calNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  calNavCenter: { flexDirection: "row", gap: 8, alignItems: "center" },
  pickerBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  pickerText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  pickerDropdown: { borderRadius: 10, borderWidth: 1, overflow: "hidden", maxHeight: 200 },
  pickerOption: { paddingHorizontal: 14, paddingVertical: 10 },
  pickerOptionText: { fontFamily: "Inter_400Regular", fontSize: 14 },
  calDaysRow: { flexDirection: "row", justifyContent: "space-around" },
  calDayHeader: { fontFamily: "Inter_500Medium", fontSize: 11, width: 34, textAlign: "center" },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calCell: { width: `${100 / 7}%`, alignItems: "center", marginBottom: 4 },
  calDay: { width: 34, height: 38, borderRadius: 8, alignItems: "center", justifyContent: "center", gap: 2 },
  calDayNum: { fontFamily: "Inter_400Regular", fontSize: 13 },
  actDot: { width: 4, height: 4, borderRadius: 2 },
  reportCard: { borderRadius: 14, borderWidth: 1, padding: 16 },
  reportHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 2 },
  reportTitle: { fontFamily: "Inter_500Medium", fontSize: 13 },
  reportNav: { flexDirection: "row" },
  reportNavBtn: { padding: 4 },
  reportDate: { fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 8 },
  emptyDay: { fontFamily: "Inter_400Regular", fontSize: 14, paddingVertical: 12 },
  reportItem: { paddingVertical: 10, borderTopWidth: 1 },
  reportItemName: { fontFamily: "Inter_700Bold", fontSize: 22 },
  reportItemSub: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 3 },
  statsSection: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  statRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", padding: 16 },
  statInfo: { flex: 1, gap: 4 },
  statCategory: { fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  statBig: { fontFamily: "Inter_700Bold", fontSize: 22 },
  statSub: { fontFamily: "Inter_400Regular", fontSize: 13 },
  laboreoList: { gap: 12, marginTop: 4 },
  laboreoItem: { gap: 2 },
});
