import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { colors } from "@/theme/tokens";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor={colors.ink} />
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas }
      }} />
    </>
  );
}
