import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import fonts from "./config/fonts";

import Navigation from "./navigation";
import React from "react";
import { ToastProvider } from "react-native-toast-notifications";
import { MD3LightTheme, PaperProvider } from "react-native-paper";
import { LogBox } from "react-native";
import Colors from "./constants/Colors";
import Spacing from "./constants/Spacing";

export default function App() {
  const [fontsLoaded] = useFonts(fonts);
  LogBox.ignoreAllLogs(); //Ignore all log notifications

  return !fontsLoaded ? null : (
    <PaperProvider
      theme={{
        ...MD3LightTheme,
        roundness: Spacing,
        colors: {
          ...MD3LightTheme.colors,
          primary: Colors.primary,
          onPrimary: "rgb(255, 255, 255)",
          primaryContainer: Colors.lightCooptalite2,
          onPrimaryContainer: Colors.DarkCooptalite,
          secondary: Colors.secondary,
          onSecondary: Colors.gray_200,
          secondaryContainer: Colors.lightCooptalite,
          onSecondaryContainer: Colors.DarkCooptalite,
          tertiary: Colors.silver,
          onTertiary: "rgb(255, 255, 255)",
          tertiaryContainer: Colors.gray_500,
          onTertiaryContainer: Colors.gray_700,
          error: "rgb(186, 26, 26)",
          onError: "rgb(255, 255, 255)",
          errorContainer: "rgb(255, 218, 214)",
          onErrorContainer: "rgb(65, 0, 2)",
          background: Colors.background,
          onBackground: Colors.DarkCooptalite,
          surface: Colors.lightCooptalite,
          onSurface: "rgb(29, 27, 30)",
          surfaceVariant: Colors.gray_700,
          onSurfaceVariant: "rgb(74, 69, 78)",
          outline: Colors.border,
          outlineVariant: "rgb(204, 196, 206)",
          shadow: "rgb(0, 0, 0)",
          scrim: "rgb(0, 0, 0)",
          inverseSurface: Colors.gray_300,
          inverseOnSurface: Colors.gray_500,
          inversePrimary: Colors.gray_700,
          elevation: {
            level0: "transparent",
            level1: "rgb(225,249,250)",
            level2: "rgb(220,240,245)",
            level3: "rgb(215,239,243)",
            level4: "rgb(210,230,235)",
            level5: "rgb(205,225,230)",
          },
          surfaceDisabled: "rgba(29, 27, 30, 0.12)",
          onSurfaceDisabled: "rgba(29, 27, 30, 0.38)",
          backdrop: "rgba(51, 47, 55, 0.4)",
        },
      }}
    >
      <ToastProvider>
        <SafeAreaProvider>
          <Navigation />
          <StatusBar />
        </SafeAreaProvider>
      </ToastProvider>
    </PaperProvider>
  );
}
