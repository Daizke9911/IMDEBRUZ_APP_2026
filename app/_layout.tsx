import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AlertProvider } from "@/context/AlertContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";

function RootNavigation() {
  const { isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />

      <AlertProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(panel)" />
        </Stack>
      </AlertProvider>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigation />
    </ThemeProvider>
  );
}

{
  /*import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AlertProvider } from "@/context/AlertContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";

function RootNavigation() {
  const { isDark } = useTheme();

  return (
    <>
      {/* Iconos oscuros en modo claro, iconos blancos en modo oscuro 
      <StatusBar style={isDark ? "light" : "dark"} />

      <AlertProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(panel)" />
        </Stack>
      </AlertProvider>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigation />
    </ThemeProvider>
  );
}*/
}
