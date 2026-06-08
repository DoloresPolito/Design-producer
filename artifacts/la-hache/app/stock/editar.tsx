import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Alert,
  LayoutChangeEvent,
  PanResponder,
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

function Slider({
  value,
  min,
  max,
  onChange,
  color,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  color: string;
}) {
  const trackWidth = useRef(0);
  const clampedPct = Math.min(1, Math.max(0, (value - min) / (max - min)));

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        if (trackWidth.current > 0) {
          const pct = Math.min(1, Math.max(0, evt.nativeEvent.locationX / trackWidth.current));
          onChange(Math.round(min + pct * (max - min)));
        }
      },
      onPanResponderMove: (_, state) => {
        if (trackWidth.current > 0) {
          const startPct = clampedPct;
          const deltaPct = state.dx / trackWidth.current;
          const newPct = Math.min(1, Math.max(0, startPct + deltaPct));
          onChange(Math.round(min + newPct * (max - min)));
        }
      },
    })
  ).current;

  return (
    <View style={sliderStyles.container}>
      <View
        style={sliderStyles.track}
        onLayout={(e: LayoutChangeEvent) => { trackWidth.current = e.nativeEvent.layout.width; }}
        {...panResponder.panHandlers}
      >
        <View style={[sliderStyles.fill, { width: `${clampedPct * 100}%` as any, backgroundColor: color }]} />
        <View style={[sliderStyles.thumb, { left: `${clampedPct * 100}%` as any, backgroundColor: color }]} />
      </View>
      <View style={sliderStyles.labels}>
        <Text style={sliderStyles.labelText}>{min}</Text>
        <Text style={sliderStyles.labelText}>{max.toLocaleString()}</Text>
      </View>
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  container: { gap: 4 },
  track: {
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
    marginHorizontal: 8,
    position: "relative",
    justifyContent: "center",
  },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 2 },
  thumb: {
    position: "absolute",
    width: 20,
    height: 20,
    borderRadius: 10,
    marginLeft: -10,
    top: -8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  labels: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 4 },
  labelText: { fontFamily: "Inter_400Regular", fontSize: 11, color: "#9E9E9E" },
});

export default function EditarStockScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { stock, updateStock } = useApp();

  const item = stock.find((s) => s.id === id) ?? stock[0];

  const [unidad, setUnidad] = useState<"kg" | "L">(item?.unidad ?? "kg");
  const [cantidad, setCantidad] = useState(String(item?.cantidad ?? 0));
  const [alerta, setAlerta] = useState(item?.alerta ?? 5);
  const [maximo, setMaximo] = useState(item?.maximo ?? 100);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleGuardar = () => {
    const qty = parseFloat(cantidad);
    if (isNaN(qty) || qty < 0) {
      Alert.alert("Error", "Ingresá un número válido");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateStock(item.id, qty, alerta, maximo);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Tu stock</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 120 : 100 + insets.bottom },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: colors.foreground }]}>Stock actual</Text>
            <View style={[styles.toggle, { borderColor: colors.border }]}>
              {(["kg", "L"] as const).map((u) => (
                <TouchableOpacity
                  key={u}
                  onPress={() => setUnidad(u)}
                  style={[styles.toggleBtn, unidad === u && { backgroundColor: colors.primary }]}
                >
                  <Text style={[styles.toggleText, { color: unidad === u ? "#FFFFFF" : colors.foreground }]}>{u}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Text style={[styles.itemName, { color: colors.mutedForeground }]}>{item?.nombre}</Text>

          <View style={[styles.qtyRow, { borderColor: colors.border }]}>
            <TextInput
              value={cantidad}
              onChangeText={setCantidad}
              keyboardType="decimal-pad"
              style={[styles.qtyInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
            />
            <Text style={[styles.qtyUnit, { color: colors.mutedForeground }]}>{unidad}</Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            Alerta por faltante de stock ({unidad})
          </Text>
          <Text style={[styles.sliderValue, { color: colors.foreground }]}>
            {alerta === 0 ? "Sin stock" : alerta}
          </Text>
          <Slider
            value={alerta}
            min={0}
            max={5000}
            onChange={setAlerta}
            color={colors.primary}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            ¿Qué es un stock alto ({unidad}) para este insumo?
          </Text>
          <Text style={[styles.sliderValue, { color: colors.foreground }]}>
            {maximo === 0 ? "Sin stock" : maximo}
          </Text>
          <Slider
            value={maximo}
            min={0}
            max={10000}
            onChange={setMaximo}
            color={colors.primary}
          />
        </View>
      </ScrollView>

      <View style={[
        styles.footer,
        { borderTopColor: colors.border, backgroundColor: colors.background, paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 16 },
      ]}>
        <TouchableOpacity style={[styles.guardarBtn, { backgroundColor: colors.primary }]} onPress={handleGuardar}>
          <Text style={styles.guardarText}>Guardar</Text>
        </TouchableOpacity>
      </View>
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
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 16 },
  headerSub: { color: "rgba(255,255,255,0.7)", fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { gap: 0 },
  section: { padding: 20, gap: 12 },
  labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { fontFamily: "Inter_500Medium", fontSize: 15 },
  toggle: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  toggleBtn: { paddingHorizontal: 14, paddingVertical: 7 },
  toggleText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  itemName: { fontFamily: "Inter_400Regular", fontSize: 14 },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  qtyInput: { flex: 1, fontSize: 18 },
  qtyUnit: { fontFamily: "Inter_500Medium", fontSize: 16 },
  sliderValue: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  divider: { height: 1 },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  guardarBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  guardarText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 16 },
});
