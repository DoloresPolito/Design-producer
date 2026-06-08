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

const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES = [
  "enero","febrero","marzo","abril","mayo","junio",
  "julio","agosto","septiembre","octubre","noviembre","diciembre",
];

function dateStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, n: number) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

const SUBTIPO_LABELS: Record<string, string> = {
  practica: "Práctica",
  torneo: "Torneo",
  taqueo: "Taqueo",
  partido: "Partido",
  exposicion: "Exposición",
  cortada: "Cortada",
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

export default function InicioScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { canchas, canchaSeleccionadaId, setCanchaSeleccionada, addEspacio, getActividadesByCancha } = useApp();

  const today = useMemo(() => new Date(), []);
  const [dateOffset, setDateOffset] = useState(0);
  const viewDate = useMemo(() => addDays(today, dateOffset), [today, dateOffset]);
  const viewDateStr = dateStr(viewDate);
  const actividadesHoy = getActividadesByCancha(canchaSeleccionadaId, viewDateStr);

  const fechaLabel = useMemo(() => {
    const d = viewDate;
    if (dateOffset === 0) return `${d.getDate()} de ${MESES[d.getMonth()]}`;
    return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
  }, [viewDate, dateOffset]);

  const handleAddCancha = () => {
    Haptics.selectionAsync();
    const num = canchas.length + 1;
    addEspacio({ nombre: `Cancha ${num}`, tipo: "Cancha", medidas: "", suelo: "", orientacion: "" });
  };

  const handleNuevaActividad = (tipo: "laboreo" | "uso" | "clima") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/actividad/nueva", params: { tipo, canchaId: canchaSeleccionadaId } });
  };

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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.canchasTabs}
        >
          {canchas.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => { Haptics.selectionAsync(); setCanchaSeleccionada(c.id); }}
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
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 100 : 80 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Nueva actividad</Text>

        <View style={styles.actionsRow}>
          {([
            { tipo: "laboreo", icon: "tool", label: "Laboreo", color: "#4CAF50" },
            { tipo: "uso", icon: "activity", label: "Uso", color: "#1B4D2E" },
            { tipo: "clima", icon: "cloud", label: "Clima", color: "#9E9E9E" },
          ] as const).map(({ tipo, icon, label, color }) => (
            <TouchableOpacity
              key={tipo}
              style={[styles.actionCard, { backgroundColor: colors.card }]}
              onPress={() => handleNuevaActividad(tipo)}
            >
              <View style={[styles.actionIcon, { backgroundColor: color + "20" }]}>
                <Feather name={icon} size={22} color={color} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.foreground }]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.actividadHeader, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.actividadTitle, { color: colors.foreground }]}>Actividad del día</Text>
            <Text style={[styles.actividadFecha, { color: colors.mutedForeground }]}>{fechaLabel}</Text>
          </View>
          <View style={styles.dateNav}>
            <TouchableOpacity
              onPress={() => { Haptics.selectionAsync(); setDateOffset((o) => o - 1); }}
              style={styles.dateNavBtn}
            >
              <Feather name="chevron-left" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { Haptics.selectionAsync(); setDateOffset((o) => o + 1); }}
              style={styles.dateNavBtn}
              disabled={dateOffset === 0}
            >
              <Feather name="chevron-right" size={20} color={dateOffset === 0 ? colors.border : colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>

        {actividadesHoy.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="clipboard" size={36} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Sin ningún reporte diario{"\n"}hasta el momento...
            </Text>
          </View>
        ) : (
          actividadesHoy.map((act) => (
            <View key={act.id} style={styles.actividadItem}>
              <Text style={[styles.actividadTipo, { color: colors.foreground }]}>
                {SUBTIPO_LABELS[act.subtipo] ?? act.subtipo}
              </Text>
              {act.valor ? (
                <Text style={[styles.actividadDetalle, { color: colors.mutedForeground }]}>{act.valor}</Text>
              ) : null}
              {act.nota ? (
                <Text style={[styles.actividadDetalle, { color: colors.mutedForeground }]}>{act.nota}</Text>
              ) : null}
            </View>
          ))
        )}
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
  scrollContent: { padding: 18 },
  sectionTitle: { fontFamily: "Inter_500Medium", fontSize: 13, marginBottom: 12 },
  actionsRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
  actionCard: { flex: 1, alignItems: "center", paddingVertical: 16, borderRadius: 12, gap: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  actionIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontFamily: "Inter_500Medium", fontSize: 12 },
  actividadHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 14, borderBottomWidth: 1, marginBottom: 14 },
  actividadTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  actividadFecha: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  dateNav: { flexDirection: "row" },
  dateNavBtn: { padding: 4 },
  emptyState: { alignItems: "center", paddingVertical: 40, gap: 12 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center", lineHeight: 22 },
  actividadItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "rgba(0,0,0,0.05)" },
  actividadTipo: { fontFamily: "Inter_700Bold", fontSize: 22 },
  actividadDetalle: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 3 },
});
