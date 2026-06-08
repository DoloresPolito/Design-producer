import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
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

import { useColors } from "@/hooks/useColors";

const REPORT_OPTIONS = [
  { id: "semanal", label: "Semanal", desc: "Última semana" },
  { id: "mensual", label: "Mensual", desc: "Último mes" },
  { id: "anual", label: "Anual", desc: "Último año" },
  { id: "personalizado", label: "Personalizado", desc: "Elegí el período" },
];

export default function ReportesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [generating, setGenerating] = useState<string | null>(null);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleGenerar = (id: string) => {
    setGenerating(id);
    setTimeout(() => {
      setGenerating(null);
      Alert.alert("Reporte generado", `El reporte ${id} fue generado y enviado a tu correo.`, [{ text: "OK" }]);
    }, 1500);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reportes del club</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 60 : 40 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>
          Generar un reporte del club
        </Text>

        {REPORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.id}
            style={[styles.reportCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => handleGenerar(opt.id)}
            disabled={generating === opt.id}
          >
            <View>
              <Text style={[styles.reportLabel, { color: colors.foreground }]}>{opt.label}</Text>
              <Text style={[styles.reportDesc, { color: colors.mutedForeground }]}>{opt.desc}</Text>
            </View>
            {generating === opt.id ? (
              <Text style={[styles.generatingText, { color: colors.mutedForeground }]}>Generando...</Text>
            ) : (
              <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
            )}
          </TouchableOpacity>
        ))}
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
  scroll: { flex: 1 },
  scrollContent: { padding: 18 },
  pageTitle: { fontFamily: "Inter_600SemiBold", fontSize: 20, marginBottom: 16, lineHeight: 28 },
  reportCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  reportLabel: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
  reportDesc: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  generatingText: { fontFamily: "Inter_400Regular", fontSize: 13 },
});
