import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

// Імпортуємо НАШ кастомний провайдер тем
import { ThemeProvider } from "../src/ThemeContext";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
