import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const COLOR_PALETTE = [
  ["#1B4D2E", "#2E7D32", "#388E3C", "#43A047", "#66BB6A"],
  ["#1565C0", "#1976D2", "#1E88E5", "#0288D1", "#0097A7"],
  ["#B71C1C", "#C62828", "#D32F2F", "#880E4F", "#AD1457"],
  ["#4527A0", "#512DA8", "#6A1B9A", "#4A148C", "#311B92"],
  ["#E65100", "#BF360C", "#6D4C41", "#4E342E", "#37474F"],
  ["#212121", "#263238", "#455A64", "#546E7A", "#78909C"],
];

export default function PersonalizaScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { primaryColor, updatePrimaryColor } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [pickerOpen, setPickerOpen] = useState(false);
  const [tempColor, setTempColor] = useState(primaryColor);

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updatePrimaryColor(tempColor);
    setPickerOpen(false);
  };

  const rows = [
    { label: "Color primario", value: primaryColor, isColor: true, onPress: () => { setTempColor(primaryColor); setPickerOpen(true); } },
    { label: "Color secundario", value: primaryColor + "30", isColor: true, onPress: undefined },
    { label: "Logo", value: "LaHachelogo.png", isColor: false, onPress: undefined },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Personaliza</Text>
          </View>
        </View>
      </View>

      <View style={{ padding: 14 }}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {rows.map((row, idx) => (
            <TouchableOpacity
              key={row.label}
              style={[styles.row, idx < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
              onPress={row.onPress}
              disabled={!row.onPress}
              activeOpacity={row.onPress ? 0.6 : 1}
            >
              <Text style={[styles.rowLabel, { color: colors.foreground }]}>{row.label}</Text>
              {row.isColor ? (
                <View style={[styles.colorSwatch, { backgroundColor: row.value }]} />
              ) : (
                <Text style={[styles.rowValue, { color: colors.primary }]}>{row.value}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Modal visible={pickerOpen} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Color primario</Text>
              <TouchableOpacity onPress={() => setPickerOpen(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.paletteGrid}>
                {COLOR_PALETTE.map((row, ri) => (
                  <View key={ri} style={styles.paletteRow}>
                    {row.map((c) => {
                      const sel = tempColor === c;
                      return (
                        <TouchableOpacity
                          key={c}
                          style={[styles.colorCell, { backgroundColor: c }, sel && styles.colorCellSelected]}
                          onPress={() => { Haptics.selectionAsync(); setTempColor(c); }}
                        >
                          {sel && <Feather name="check" size={14} color="#FFFFFF" />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </View>

              <View style={styles.previewRow}>
                <View style={[styles.previewChip, { backgroundColor: tempColor }]}>
                  <Text style={styles.previewChipText}>Vista previa</Text>
                </View>
                <Text style={[styles.previewHex, { color: colors.mutedForeground }]}>{tempColor.toUpperCase()}</Text>
              </View>
            </ScrollView>

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: tempColor }]} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 16 },
  rowLabel: { fontFamily: "Inter_400Regular", fontSize: 15 },
  rowValue: { fontFamily: "Inter_400Regular", fontSize: 14 },
  colorSwatch: { width: 26, height: 26, borderRadius: 13 },
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 40, gap: 16 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#CCCCCC", alignSelf: "center", marginBottom: 4 },
  sheetHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sheetTitle: { fontFamily: "Inter_700Bold", fontSize: 17 },
  paletteGrid: { gap: 10 },
  paletteRow: { flexDirection: "row", gap: 10 },
  colorCell: { width: 52, height: 52, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  colorCellSelected: { borderWidth: 3, borderColor: "#FFFFFF" },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 16 },
  previewChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  previewChipText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  previewHex: { fontFamily: "Inter_400Regular", fontSize: 14 },
  saveBtn: { paddingVertical: 16, borderRadius: 14, alignItems: "center", marginTop: 8 },
  saveBtnText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 16 },
});
