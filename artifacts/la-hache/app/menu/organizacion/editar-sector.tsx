import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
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

import { useApp, type EspacioTipo } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TIPOS: EspacioTipo[] = ["Cancha", "Pista de Vareo", "Otro"];
const SUELOS = ["Bermuda híbrida Tiffway 419", "Rye grass", "Kikuyo", "Arena", "Pasto natural", "Otro"];
const ORIENTACIONES = ["Norte-Sur", "Este-Oeste", "Noreste-Suroeste", "Noroeste-Sureste"];

function Selector({ label, options, value, onSelect, colors }: {
  label: string; options: string[]; value: string; onSelect: (v: string) => void; colors: any;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={sel.container}>
      <View style={sel.row}>
        <Text style={[sel.label, { color: colors.foreground }]}>{label}</Text>
        <TouchableOpacity style={[sel.valueRow, { borderColor: colors.border }]} onPress={() => setOpen(!open)}>
          <Text style={[sel.value, { color: colors.foreground }]}>{value || "Seleccionar"}</Text>
          <Feather name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>
      {open && (
        <View style={[sel.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {options.map((opt) => (
            <TouchableOpacity key={opt} style={sel.option} onPress={() => { onSelect(opt); setOpen(false); }}>
              <Text style={[sel.optionText, { color: opt === value ? colors.primary : colors.foreground }]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const sel = StyleSheet.create({
  container: { gap: 4 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "rgba(0,0,0,0.06)", paddingVertical: 14 },
  label: { fontFamily: "Inter_400Regular", fontSize: 15 },
  valueRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  value: { fontFamily: "Inter_400Regular", fontSize: 14 },
  dropdown: { borderRadius: 10, borderWidth: 1, overflow: "hidden", marginTop: 4 },
  option: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "rgba(0,0,0,0.05)" },
  optionText: { fontFamily: "Inter_400Regular", fontSize: 14 },
});

export default function EditarSectorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { espacios, updateEspacio } = useApp();
  const espacio = espacios.find((e) => e.id === id);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [nombre, setNombre] = useState(espacio?.nombre ?? "");
  const [tipo, setTipo] = useState<EspacioTipo>(espacio?.tipo ?? "Cancha");
  const [medidas, setMedidas] = useState(espacio?.medidas ?? "");
  const [suelo, setSuelo] = useState(espacio?.suelo ?? "");
  const [orientacion, setOrientacion] = useState(espacio?.orientacion ?? "");

  const handleSave = () => {
    if (!id) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateEspacio(id, { nombre, tipo, medidas, suelo, orientacion });
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Editar sector</Text>
          </View>
          <Feather name="activity" size={20} color="rgba(255,255,255,0.5)" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === "web" ? 120 : 100 + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Nombre</Text>
            <View style={styles.fieldRight}>
              <TextInput
                value={nombre}
                onChangeText={setNombre}
                style={[styles.fieldInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
              />
              <Feather name="edit-2" size={14} color={colors.mutedForeground} />
            </View>
          </View>
          <Selector label="Tipo" options={TIPOS} value={tipo} onSelect={(v) => setTipo(v as EspacioTipo)} colors={colors} />
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Medidas</Text>
            <View style={styles.fieldRight}>
              <TextInput
                value={medidas}
                onChangeText={setMedidas}
                style={[styles.fieldInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
                placeholder="Ej: 274m x 146m"
                placeholderTextColor={colors.mutedForeground}
              />
              <Feather name="edit-2" size={14} color={colors.mutedForeground} />
            </View>
          </View>
          <Selector label="Suelo" options={SUELOS} value={suelo} onSelect={setSuelo} colors={colors} />
          <Selector label="Orientación del sol" options={ORIENTACIONES} value={orientacion} onSelect={setOrientacion} colors={colors} />
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 }]}>
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Guardar</Text>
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
  content: { padding: 14 },
  card: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, overflow: "visible" },
  fieldRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "rgba(0,0,0,0.06)", paddingVertical: 14 },
  fieldLabel: { fontFamily: "Inter_400Regular", fontSize: 15 },
  fieldRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  fieldInput: { fontSize: 14, textAlign: "right", minWidth: 80 },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  saveBtn: { paddingVertical: 16, borderRadius: 14, alignItems: "center" },
  saveBtnText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 16 },
});
