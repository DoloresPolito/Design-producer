import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React, { useMemo } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

const isWeb = Platform.OS === "web";

export default function TabLayout() {
  const colors = useColors();

  const screenOptions = useMemo(
    () => ({
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.tabBarInactive,
      headerShown: false,
      tabBarStyle: {
        position: "absolute" as const,
        backgroundColor: colors.tabBarBackground,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        elevation: 0,
        height: isWeb ? 84 : 60,
      },
      tabBarBackground: () => (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBarBackground }]} />
      ),
      tabBarLabelStyle: {
        fontFamily: "Inter_500Medium",
        fontSize: 11,
        marginBottom: isWeb ? 10 : 4,
      },
      tabBarIconStyle: {
        marginTop: isWeb ? 10 : 4,
      },
    }),
    [colors]
  );

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color }) => <Feather name="home" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="mi-club"
        options={{
          title: "Mi club",
          tabBarIcon: ({ color }) => <Feather name="clipboard" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="stock"
        options={{
          title: "Stock",
          tabBarIcon: ({ color }) => <Feather name="box" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="menu"
        options={{
          title: "Menú",
          tabBarIcon: ({ color }) => <Feather name="menu" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="reportes"
        options={{ href: null }}
      />
    </Tabs>
  );
}
