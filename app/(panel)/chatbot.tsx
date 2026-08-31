import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

export default function ChatBotScreen() {
  return (
    <View style={styles.container}>
      {/* MARCA DE AGUA EN EL FONDO */}
      <BackgroundWatermark opacity={0.06} />

      <View style={styles.iconCircle}>
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={40}
          color="#0284c7"
        />
      </View>
      <Text style={styles.title}>Asistente Virtual Deportivo</Text>
      <Text style={styles.subtitle}>
        Realiza consultas sobre tus entrenamientos, recomendaciones de descanso
        y motivación deportiva.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    position: "relative",
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748b",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
  },
});
