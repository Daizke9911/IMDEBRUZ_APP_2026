import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";

type SeccionGestion = "nutricion" | "fisicos" | "agenda" | "atletas" | "club";

export default function GestionScreen() {
  const params = useLocalSearchParams<{ seccion?: string }>();
  const { colors, isDark } = useTheme();
  const [seccionActiva, setSeccionActiva] =
    useState<SeccionGestion>("nutricion");

  useEffect(() => {
    if (params.seccion) {
      setSeccionActiva(params.seccion as SeccionGestion);
    }
  }, [params.seccion]);

  const tabs: {
    key: SeccionGestion;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    { key: "nutricion", label: "Nutrición", icon: "restaurant-outline" },
    { key: "fisicos", label: "Físicos", icon: "barbell-outline" },
    { key: "agenda", label: "Agenda", icon: "calendar-outline" },
    { key: "atletas", label: "Atletas", icon: "people-outline" },
    { key: "club", label: "Club", icon: "shield-outline" },
  ];

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      {/* Barra horizontal de pestañas internas */}
      <View
        style={[
          styles.tabHeader,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {tabs.map((tab) => {
            const activo = seccionActiva === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.tabButton,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                  activo && {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={() => setSeccionActiva(tab.key)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={tab.icon}
                  size={16}
                  color={activo ? colors.primary : colors.subtext}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    { color: activo ? colors.primary : colors.subtext },
                    activo && styles.tabLabelActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Contenido dinámico según la sección seleccionada */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {seccionActiva === "nutricion" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Planes Nutricionales
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Asignación de dietas, macronutrientes y suplementación para
              atletas.
            </Text>
          </View>
        )}

        {seccionActiva === "fisicos" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Planes Físicos y Rutinas
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Carga de microciclos, ejercicios de fuerza, resistencia y
              velocidad.
            </Text>
          </View>
        )}

        {seccionActiva === "agenda" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Agenda y Calendario de Campo
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Planificación de entrenamientos, chequeos médicos y competencias.
            </Text>
          </View>
        )}

        {seccionActiva === "atletas" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Lista de Atletas Registrados
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Directorio técnico, fichas médicas y datos de contacto.
            </Text>
          </View>
        )}

        {seccionActiva === "club" && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Información del Club / Instituto
            </Text>
            <Text style={[styles.cardDesc, { color: colors.subtext }]}>
              Configuración de disciplinas, categorías y sedes habilitadas.
            </Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  tabHeader: {
    borderBottomWidth: 1,
    paddingVertical: 10,
    zIndex: 1,
  },
  tabScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  tabLabelActive: {
    fontWeight: "700",
  },
  content: {
    padding: 18,
    paddingBottom: 95,
  },
  card: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
});
