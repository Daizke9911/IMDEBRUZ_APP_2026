import { Stack } from "expo-router";
import { AlertProvider } from "@/context/AlertContext";

export default function RootLayout() {
  return (
    <AlertProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(panel)" />
      </Stack>
    </AlertProvider>
  );
}
