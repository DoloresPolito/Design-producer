import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type ActividadTipo = "laboreo" | "uso" | "clima";

const LABOREO_OPTS = [
  "Corte", "Bordeada",
  "Regada", "Marcada",
  "Sacabocado", "Cepillo/Rastra",
  "Arenada", "Fertilizada",
  "Fumigada", "Verti Drain",
  "Verti Cut", "Subsolador",
];

const USO_OPTS = ["Práctica", "Torneo", "Taqueo", "Partido", "Exposición", "Otro"];
const CLIMA_OPTS = ["Lluvia", "Helada"];
const DESGASTE_OPTS = ["Alto", "Intermedio", "Bajo"];
const INSUMOS = ["Fosfato Diamonico", "Floranid Permanent", "Urea", "Nitrocomplex", "Sulfato de Hierro"];

const TIPO_OPTIONS: Record<ActividadTipo, string[]> = {
  laboreo: LABOREO_OPTS,
  uso: USO_OPTS,
  clima: CLIMA_OPTS,
};

const MESES_FULL = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DIAS_HEADER = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"];

function buildCalendar(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);
  return cells;
}

function toId(s: string) {
  return s.toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[áéíóúü/]/g, (c: string) => ({ á:"a",é:"e",í:"i",ó:"o",ú:"u",ü:"u","/":"_" }[c] ?? c));
}

export default function NuevaActividadScreen() {
  const { tipo: tipoProp, canchaId: canchaIdProp } = useLocalSearchParams<{ tipo: string; canchaId: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { canchas, addActividad, miembros } = useApp();

  const tipo = (tipoProp as ActividadTipo) ?? "uso";
  const canchaId = canchaIdProp ?? "1";
  const cancha = canchas.find((c) => c.id === canchaId);

  const today = useMemo(() => new Date(), []);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  const [selectedTipo, setSelectedTipo] = useState("");
  const [desgaste, setDesgaste] = useState("");
  const [chukkers, setChukkers] = useState("");
  const [insumo, setInsumo] = useState("");
  const [insumoOpen, setInsumoOpen] = useState(false);
  const [litros, setLitros] = useState("");
  const [mm, setMm] = useState("");
  const [nota, setNota] = useState("");

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [day, setDay] = useState(today.getDate());
  const [encargado, setEncargado] = useState(miembros.find((m) => m.esTu)?.nombre ?? "");

  const calendar = useMemo(() => buildCalendar(year, month), [year, month]);

  const steps = useMemo(() => {
    const s: string[] = ["tipo"];
    if (tipo === "uso") { s.push("desgaste"); s.push("chukkers"); }
    if (tipo === "laboreo" && selectedTipo === "Fertilizada") s.push("fertilizacion");
    if (tipo === "clima" && selectedTipo === "Lluvia") s.push("mm");
    s.push("fecha");
    s.push("encargado");
    s.push("resumen");
    return s;
  }, [tipo, selectedTipo]);

  const currentStep = steps[step] ?? "resumen";
  const isLast = step === steps.length - 1;

  const canNext = useMemo(() => {
    if (currentStep === "tipo") return selectedTipo !== "";
    if (currentStep === "desgaste") return desgaste !== "";
    if (currentStep === "chukkers") return chukkers !== "";
    if (currentStep === "mm") return mm !== "";
    return true;
  }, [currentStep, selectedTipo, desgaste, chukkers, mm]);

  const tipoLabel = { laboreo: "Laboreo", uso: "Uso", clima: "Clima" }[tipo];

  const buildValor = () => {
    if (tipo === "uso" && chukkers) return `${chukkers} chukkers`;
    if (tipo === "clima" && mm) return `${mm} milímetros`;
    if (tipo === "laboreo" && selectedTipo === "Fertilizada" && insumo) return litros ? `${insumo} · ${litros}` : insumo;
    return undefined;
  };

  const handleSubmit = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addActividad({
      canchaId,
      tipo,
      subtipo: toId(selectedTipo),
      fecha: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      valor: buildValor(),
      nota: nota || undefined,
      desgaste: desgaste || undefined,
      encargado: encargado || undefined,
    });
    setDone(true);
  };

  const goNext = () => {
    Haptics.selectionAsync();
    if (isLast) { handleSubmit(); return; }
    setStep((s) => s + 1);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const isFirstStep = step === 0;
  const nextLabel = isLast
    ? tipo === "clima" ? `Cargar ${selectedTipo || "Clima"}` : tipo === "uso" ? "Cargar Uso" : "Cargar Laboreo"
    : isFirstStep ? "Comenzar"
    : "Siguiente";

  if (done) {
    const iconBg = colors.secondary;
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Feather name="chevron-left" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle}>La Hache Polo Club</Text>
              <Text style={styles.headerSub}>Cargar {tipoLabel} · {cancha?.nombre}</Text>
            </View>
          </View>
        </View>
        <View style={styles.successContent}>
          <View style={[styles.successIconWrap, { backgroundColor: iconBg }]}>
            <Feather name="clipboard" size={38} color={colors.primary} />
            <View style={[styles.successCheck, { backgroundColor: colors.primary }]}>
              <Feather name="check" size={12} color="#FFFFFF" />
            </View>
          </View>
          <Text style={[styles.successText, { color: colors.foreground }]}>
            Carga de {selectedTipo.toLowerCase()} realizado con éxito.
          </Text>
        </View>
        <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
          <TouchableOpacity style={[styles.nextBtn, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
            <Text style={styles.nextBtnText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case "tipo": {
        const opts = TIPO_OPTIONS[tipo];
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
              {tipo === "laboreo" ? "Tarea realizada" : tipo === "uso" ? "Tipo" : "Clima"}
            </Text>
            <View style={styles.optionGrid}>
              {opts.map((t) => {
                const sel = selectedTipo === t;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[styles.optionCard, { borderColor: sel ? colors.primary : colors.border, backgroundColor: colors.card, borderWidth: sel ? 2 : 1 }]}
                    onPress={() => { Haptics.selectionAsync(); setSelectedTipo(t); }}
                  >
                    <Text style={[styles.optionText, { color: sel ? colors.primary : colors.foreground }]}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      }

      case "desgaste":
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>Desgaste</Text>
            <View style={styles.optionGrid}>
              {DESGASTE_OPTS.map((d) => {
                const sel = desgaste === d;
                return (
                  <TouchableOpacity
                    key={d}
                    style={[styles.optionCard, { borderColor: sel ? colors.primary : colors.border, backgroundColor: colors.card, borderWidth: sel ? 2 : 1 }]}
                    onPress={() => { Haptics.selectionAsync(); setDesgaste(d); }}
                  >
                    <Text style={[styles.optionText, { color: sel ? colors.primary : colors.foreground }]}>{d}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );

      case "chukkers":
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>Chuckers</Text>
            <View style={[styles.stepper, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <TouchableOpacity
                style={[styles.stepperBtn, { borderRightColor: colors.border }]}
                onPress={() => { Haptics.selectionAsync(); setChukkers((v) => String(Math.max(0, parseInt(v || "0") - 1))); }}
              >
                <Feather name="minus" size={22} color={colors.primary} />
              </TouchableOpacity>
              <TextInput
                value={chukkers}
                onChangeText={(t) => setChukkers(t.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.stepperInput, { color: colors.foreground }]}
                textAlign="center"
              />
              <TouchableOpacity
                style={[styles.stepperBtn, { borderLeftColor: colors.border }]}
                onPress={() => { Haptics.selectionAsync(); setChukkers((v) => String(parseInt(v || "0") + 1)); }}
              >
                <Feather name="plus" size={22} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.presetRow}>
              {[6, 8, 10, 12, 16, 24].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[styles.presetChip, { borderColor: chukkers === String(n) ? colors.primary : colors.border, backgroundColor: chukkers === String(n) ? colors.primary : colors.card }]}
                  onPress={() => { Haptics.selectionAsync(); setChukkers(String(n)); }}
                >
                  <Text style={[styles.presetChipText, { color: chukkers === String(n) ? "#FFFFFF" : colors.foreground }]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case "mm":
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>Milímetros</Text>
            <View style={[styles.stepper, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <TouchableOpacity
                style={[styles.stepperBtn, { borderRightColor: colors.border }]}
                onPress={() => { Haptics.selectionAsync(); setMm((v) => String(Math.max(0, parseFloat(v || "0") - 1))); }}
              >
                <Feather name="minus" size={22} color={colors.primary} />
              </TouchableOpacity>
              <TextInput
                value={mm}
                onChangeText={(t) => setMm(t.replace(/[^0-9.]/g, ""))}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.stepperInput, { color: colors.foreground }]}
                textAlign="center"
              />
              <TouchableOpacity
                style={[styles.stepperBtn, { borderLeftColor: colors.border }]}
                onPress={() => { Haptics.selectionAsync(); setMm((v) => String(parseFloat(v || "0") + 1)); }}
              >
                <Feather name="plus" size={22} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.presetRow}>
              {[5, 10, 15, 18, 20, 25, 30].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[styles.presetChip, { borderColor: mm === String(n) ? colors.primary : colors.border, backgroundColor: mm === String(n) ? colors.primary : colors.card }]}
                  onPress={() => { Haptics.selectionAsync(); setMm(String(n)); }}
                >
                  <Text style={[styles.presetChipText, { color: mm === String(n) ? "#FFFFFF" : colors.foreground }]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case "fertilizacion":
        return (
          <View style={styles.stepContent}>
            <View style={styles.fertRow}>
              <Text style={[styles.fertKey, { color: colors.mutedForeground }]}>Tarea</Text>
              <Text style={[styles.fertVal, { color: colors.foreground }]}>{selectedTipo}</Text>
            </View>

            <View style={[styles.fertDivider, { borderTopColor: colors.border }]} />

            <TouchableOpacity
              style={styles.fertRow}
              onPress={() => { Haptics.selectionAsync(); setInsumoOpen(!insumoOpen); }}
            >
              <Text style={[styles.fertKey, { color: colors.mutedForeground }]}>Insumo</Text>
              <View style={styles.fertRight}>
                {insumo ? <Text style={[styles.fertVal, { color: colors.foreground }]}>{insumo}</Text> : <Text style={[styles.fertPlaceholder, { color: colors.mutedForeground }]}>Seleccionar</Text>}
                <Feather name={insumoOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.mutedForeground} />
              </View>
            </TouchableOpacity>

            {insumoOpen && (
              <View style={styles.insumoGrid}>
                {[...INSUMOS, "Agregar +"].map((ins) => {
                  const sel = insumo === ins;
                  return (
                    <TouchableOpacity
                      key={ins}
                      style={[styles.optionCard, { borderColor: sel ? colors.primary : colors.border, backgroundColor: colors.card, borderWidth: sel ? 2 : 1 }]}
                      onPress={() => { Haptics.selectionAsync(); if (ins !== "Agregar +") { setInsumo(ins); setInsumoOpen(false); } }}
                    >
                      <Text style={[styles.optionText, { color: sel ? colors.primary : colors.foreground }]}>{ins}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <View style={[styles.fertDivider, { borderTopColor: colors.border }]} />

            <View style={styles.fertInputRow}>
              <Text style={[styles.fertKey, { color: colors.mutedForeground }]}>Litros</Text>
              <TextInput
                value={litros}
                onChangeText={setLitros}
                keyboardType="decimal-pad"
                placeholder="—"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.fertInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
              />
            </View>

            <View style={[styles.fertDivider, { borderTopColor: colors.border }]} />

            <View style={styles.fertInputRow}>
              <Text style={[styles.fertKey, { color: colors.mutedForeground }]}>Nota</Text>
              <TextInput
                value={nota}
                onChangeText={setNota}
                placeholder="Opcional"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.fertInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
              />
            </View>
          </View>
        );

      case "fecha": {
        const isToday = (d: number | null) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
        return (
          <View style={styles.stepContent}>
            <View style={styles.calHeader}>
              <Text style={[styles.calTitle, { color: colors.foreground }]}>{MESES_FULL[month]} {year}</Text>
              <View style={styles.calNavBtns}>
                <TouchableOpacity onPress={() => { Haptics.selectionAsync(); if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); }}>
                  <Feather name="chevron-left" size={22} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { Haptics.selectionAsync(); if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); }}>
                  <Feather name="chevron-right" size={22} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.calDaysHeader}>
              {DIAS_HEADER.map((d) => <Text key={d} style={[styles.calDayLabel, { color: colors.mutedForeground }]}>{d}</Text>)}
            </View>
            <View style={styles.calGrid}>
              {calendar.map((d, idx) => (
                <View key={idx} style={styles.calCell}>
                  {d !== null ? (
                    <TouchableOpacity
                      style={[styles.calDay, d === day && { backgroundColor: colors.primary }]}
                      onPress={() => { Haptics.selectionAsync(); setDay(d); }}
                    >
                      <Text style={[styles.calDayNum, { color: d === day ? "#FFFFFF" : colors.foreground }, isToday(d) && d !== day && { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
                        {d}
                      </Text>
                    </TouchableOpacity>
                  ) : <View style={styles.calDay} />}
                </View>
              ))}
            </View>
            <View style={[styles.timeRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.timeLabel, { color: colors.foreground }]}>Time</Text>
              <Text style={[styles.timeValue, { color: colors.mutedForeground }]}>12:00AM</Text>
            </View>
          </View>
        );
      }

      case "encargado":
        return (
          <View style={styles.stepContent}>
            <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>Encargado</Text>
            <View style={styles.optionGrid}>
              {miembros.map((m) => {
                const sel = encargado === m.nombre;
                return (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.optionCard, { borderColor: sel ? colors.primary : colors.border, backgroundColor: colors.card, borderWidth: sel ? 2 : 1 }]}
                    onPress={() => { Haptics.selectionAsync(); setEncargado(m.nombre); }}
                  >
                    <Text style={[styles.optionText, { color: sel ? colors.primary : colors.foreground }]}>{m.nombre}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );

      case "resumen": {
        const valor = buildValor();
        const rows = [
          selectedTipo ? { label: selectedTipo } : null,
          desgaste ? { label: desgaste } : null,
          valor ? { label: valor } : null,
          { label: `${day} de ${MESES_FULL[month]}` },
          encargado ? { label: encargado } : null,
        ].filter(Boolean) as { label: string }[];

        return (
          <View style={styles.stepContent}>
            {rows.map((row, idx) => (
              <View key={idx} style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>{row.label}</Text>
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              </View>
            ))}
          </View>
        );
      }

      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => step === 0 ? router.back() : setStep((s) => s - 1)}
            style={styles.backBtn}
          >
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Cargar {tipoLabel} · {cancha?.nombre}</Text>
          </View>
          <View style={styles.logoPlaceholder}>
            <Text style={styles.logoText}>Ħ</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 120 : 100 + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: canNext ? colors.primary : colors.muted }]}
          onPress={goNext}
          disabled={!canNext}
        >
          <Text style={[styles.nextBtnText, { color: canNext ? "#FFFFFF" : colors.mutedForeground }]}>
            {nextLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  headerTop: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 12 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  headerInfo: { flex: 1 },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 15 },
  headerSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
  logoPlaceholder: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  logoText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 18 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20 },

  stepContent: { gap: 0 },
  stepLabel: { fontFamily: "Inter_500Medium", fontSize: 14, marginBottom: 16 },

  optionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  optionCard: {
    width: "47%",
    paddingVertical: 20,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: { fontFamily: "Inter_500Medium", fontSize: 15, textAlign: "center" },

  stepper: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  stepperBtn: { width: 60, height: 60, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "transparent" },
  stepperInput: { flex: 1, fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center", height: 60 },
  presetRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  presetChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  presetChipText: { fontFamily: "Inter_500Medium", fontSize: 14 },

  fertRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 16 },
  fertKey: { fontFamily: "Inter_400Regular", fontSize: 15, width: 70 },
  fertVal: { fontFamily: "Inter_400Regular", fontSize: 15 },
  fertPlaceholder: { fontFamily: "Inter_400Regular", fontSize: 15 },
  fertRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  fertDivider: { borderTopWidth: StyleSheet.hairlineWidth },
  insumoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingVertical: 12 },
  fertInputRow: { flexDirection: "row", alignItems: "center", paddingVertical: 16, gap: 12 },
  fertInput: { flex: 1, fontSize: 15 },

  calHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  calTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  calNavBtns: { flexDirection: "row", gap: 4 },
  calDaysHeader: { flexDirection: "row", justifyContent: "space-around", marginBottom: 4 },
  calDayLabel: { fontFamily: "Inter_500Medium", fontSize: 11, width: 36, textAlign: "center" },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calCell: { width: `${100 / 7}%`, alignItems: "center", marginBottom: 6 },
  calDay: { width: 36, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  calDayNum: { fontFamily: "Inter_400Regular", fontSize: 14 },
  timeRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 14, marginTop: 8, borderTopWidth: 1 },
  timeLabel: { fontFamily: "Inter_500Medium", fontSize: 15 },
  timeValue: { fontFamily: "Inter_400Regular", fontSize: 15 },

  summaryRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 20, borderBottomWidth: StyleSheet.hairlineWidth },
  summaryValue: { fontFamily: "Inter_500Medium", fontSize: 16 },

  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  nextBtn: { paddingVertical: 17, borderRadius: 14, alignItems: "center" },
  nextBtnText: { fontFamily: "Inter_700Bold", fontSize: 17 },

  successContent: { flex: 1, alignItems: "center", justifyContent: "center", gap: 24, padding: 32 },
  successIconWrap: { width: 90, height: 90, borderRadius: 45, alignItems: "center", justifyContent: "center" },
  successCheck: { position: "absolute", bottom: 4, right: 4, width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  successText: { fontFamily: "Inter_600SemiBold", fontSize: 19, textAlign: "center", lineHeight: 30 },
});
