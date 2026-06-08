import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

export default function NotificacionesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [reportes, setReportes] = useState(true);
  const [faltante, setFaltante] = useState(true);

  const toggle = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
    Haptics.selectionAsync();
    setter((v) => !v);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPadding + 12, paddingBottom: 16 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>La Hache Polo Club</Text>
            <Text style={styles.headerSub}>Notificaciones</Text>
          </View>
        </View>
      </View>

      <View style={{ padding: 16, gap: 12 }}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
            <View style={styles.textCol}>
              <Text style={[styles.rowTitle, { color: colors.foreground }]}>Reporte diarios y semanales</Text>
              <Text style={[styles.rowDesc, { color: colors.mutedForeground }]}>
                Recibí un análisis detallado del estado de tus campos, tareas completadas y uso de recursos al finalizar cada jornada y semana.
              </Text>
            </View>
            <Switch
              value={reportes}
              onValueChange={() => toggle(setReportes)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={colors.muted}
            />
          </View>
          <View style={styles.row}>
            <View style={styles.textCol}>
              <Text style={[styles.rowTitle, { color: colors.foreground }]}>Faltante de stock</Text>
              <Text style={[styles.rowDesc, { color: colors.mutedForeground }]}>
                Recibí una alerta inmediata en el momento exacto en que se agote el stock de fertilizantes, semillas o materiales esenciales.
              </Text>
            </View>
            <Switch
              value={faltante}
              onValueChange={() => toggle(setFaltante)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={colors.muted}
            />
          </View>
        </View>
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
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: 16, paddingVertical: 16, gap: 12 },
  textCol: { flex: 1, gap: 4 },
  rowTitle: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  rowDesc: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 18 },
});
