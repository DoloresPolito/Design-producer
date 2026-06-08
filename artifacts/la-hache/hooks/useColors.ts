import { useContext } from "react";
import { useColorScheme } from "react-native";

import { AppContext } from "@/context/AppContext";
import colors from "@/constants/colors";

export function useColors() {
  useColorScheme();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ctx = useContext(AppContext) as any;
  const primaryColor: string = ctx?.primaryColor ?? colors.light.primary;
  const base = colors.light;

  return {
    ...base,
    primary: primaryColor,
    tint: primaryColor,
    accent: primaryColor,
    headerBackground: primaryColor,
    tabBarActive: primaryColor,
    secondary: primaryColor + "18",
    radius: colors.radius,
  };
}
