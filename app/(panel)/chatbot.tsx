import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";

export default function ChatBotScreen() {
  const { colors, isDark } = useTheme();

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      {/* MARCA DE AGUA ADAPTADA */}
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={40}
          color={colors.primary}
        />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>
        Asistente Virtual Deportivo
      </Text>
      <Text style={[styles.subtitle, { color: colors.subtext }]}>
        Realiza consultas sobre tus entrenamientos, recomendaciones de descanso
        y motivación deportiva.
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    position: "relative",
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
  },
});
