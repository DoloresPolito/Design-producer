import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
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

export default function TuStockScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { stock, addStockItem } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [addModal, setAddModal] = useState<"fertilizante" | "fitosanitario" | null>(null);
  const [newNombre, setNewNombre] = useState("");
  const [newCantidad, setNewCantidad] = useState("");
  const [newUnidad, setNewUnidad] = useState<"kg" | "L">("kg");

  const fertilizantes = stock.filter((s) => s.categoria === "fertilizante");
  const fitosanitarios = stock.filter((s) => s.categoria === "fitosanitario");

  const handleAdd = () => {
    if (!newNombre.trim()) { Alert.alert("Error", "Ingresá el nombre del insumo"); return; }
    const qty = parseFloat(newCantidad);
    addStockItem({
      nombre: newNombre.trim(),
      cantidad: isNaN(qty) ? 0 : qty,
      unidad: newUnidad,
      alerta: 5,
      maximo: 100,
      categoria: addModal!,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAddModal(null);
    setNewNombre("");
    setNewCantidad("");
    setNewUnidad("kg");
  };

  const renderSection = (
    items: typeof stock,
    title: string,
    cat: "fertilizante" | "fitosanitario"
  ) => (
    <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
        <TouchableOpacity
          onPress={() => { Haptics.selectionAsync(); setAddModal(cat); }}
          style={styles.addBtn}
        >
          <Feather name="plus" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
      {items.map((item, idx) => {
        const sinStock = item.cantidad === 0;
        return (
          <View
            key={item.id}
            style={[
              styles.itemRow,
              idx < items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
            ]}
          >
            <Text style={[styles.itemName, { color: colors.foreground }]}>{item.nombre}</Text>
            <View style={styles.itemRight}>
              {sinStock ? (
                <Text style={[styles.sinStock, { color: colors.critical }]}>Sin stock</Text>
              ) : (
                <Text style={[styles.itemQty, { color: colors.mutedForeground }]}>
                  {item.cantidad}{item.unidad}
                </Text>
              )}
              <TouchableOpacity
                onPress={() => router.push({ pathname: "/stock/editar", params: { id: item.id } })}
                style={styles.editIcon}
              >
                <Feather name="edit-2" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </View>
  );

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
          { paddingBottom: Platform.OS === "web" ? 80 : 40 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {renderSection(fertilizantes, "Fertilizantes", "fertilizante")}
        {renderSection(fitosanitarios, "Fitosanitarios", "fitosanitario")}
      </ScrollView>

      <Modal visible={addModal !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              Nuevo {addModal === "fertilizante" ? "fertilizante" : "fitosanitario"}
            </Text>
            <TextInput
              value={newNombre}
              onChangeText={setNewNombre}
              placeholder="Nombre del insumo"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.modalInput, { color: colors.foreground, borderColor: colors.border, fontFamily: "Inter_400Regular" }]}
            />
            <View style={styles.modalRow}>
              <TextInput
                value={newCantidad}
                onChangeText={setNewCantidad}
                keyboardType="decimal-pad"
                placeholder="Cantidad"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.modalInputSmall, { color: colors.foreground, borderColor: colors.border, fontFamily: "Inter_400Regular" }]}
              />
              <View style={[styles.unidadToggle, { borderColor: colors.border }]}>
                {(["kg", "L"] as const).map((u) => (
                  <TouchableOpacity
                    key={u}
                    onPress={() => setNewUnidad(u)}
                    style={[styles.unidadBtn, newUnidad === u && { backgroundColor: colors.primary }]}
                  >
                    <Text style={[styles.unidadText, { color: newUnidad === u ? "#FFFFFF" : colors.foreground }]}>{u}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                onPress={() => setAddModal(null)}
              >
                <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: colors.primary }]} onPress={handleAdd}>
                <Text style={styles.confirmText}>Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  scrollContent: { padding: 14, gap: 14 },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.08)",
  },
  sectionTitle: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  addBtn: { padding: 4 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  itemName: { fontFamily: "Inter_500Medium", fontSize: 15, flex: 1 },
  itemRight: { flexDirection: "row", alignItems: "center", gap: 12 },
  itemQty: { fontFamily: "Inter_500Medium", fontSize: 14 },
  sinStock: { fontFamily: "Inter_500Medium", fontSize: 14 },
  editIcon: { padding: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 14,
  },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18, marginBottom: 4 },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  modalRow: { flexDirection: "row", gap: 10 },
  modalInputSmall: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  unidadToggle: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  unidadBtn: { paddingHorizontal: 16, paddingVertical: 12 },
  unidadText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  confirmBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  confirmText: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
