import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MotivacionView from "@/components/atleta/MotivacionVista";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";

export default function ProgresoScreen() {
  const params = useLocalSearchParams<{ seccion?: string }>();
  const { colors, isDark } = useTheme();

  const [rolActivo, setRolActivo] = useState<string | null>(null);
  const [seccionActiva, setSeccionActiva] = useState<string>("fisico");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const rol = await AsyncStorage.getItem("rol_activo");
      const rolNormalizado = rol ? rol.toLowerCase().trim() : "atleta";
      setRolActivo(rolNormalizado);

      if (params.seccion) {
        setSeccionActiva(params.seccion);
      } else {
        setSeccionActiva(
          rolNormalizado === "entrenador" ? "personales" : "fisico",
        );
      }
      setLoading(false);
    };
    init();
  }, [params.seccion]);

  if (loading) {
    return (
      <LinearGradient
        colors={colors.screenGradient}
        style={styles.loadingCenter}
      >
        <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />
        <ActivityIndicator size="large" color={colors.primary} />
      </LinearGradient>
    );
  }

  const esEntrenador = rolActivo === "entrenador";

  // Pestañas para Atleta
  const tabsAtleta = [
    { key: "fisico", label: "Plan Físico", icon: "barbell-outline" },
    { key: "nutricional", label: "Nutrición", icon: "restaurant-outline" },
    { key: "motivacion", label: "Motivación", icon: "sparkles-outline" },
    { key: "logros", label: "Logros", icon: "trophy-outline" },
  ];

  // Pestañas para Entrenador
  const tabsEntrenador = [
    { key: "personales", label: "Logros Personales", icon: "medal-outline" },
    { key: "atletas", label: "Logros de Atletas", icon: "trophy-outline" },
    { key: "estadisticas", label: "Estadísticas", icon: "stats-chart-outline" },
  ];

  const tabsActuales = esEntrenador ? tabsEntrenador : tabsAtleta;

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      {/* BARRA SUPERIOR DE SUBSECCIONES */}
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
          {tabsActuales.map((tab) => {
            const activo = seccionActiva === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.tabBtn,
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
                  name={tab.icon as any}
                  size={16}
                  color={activo ? colors.primary : colors.subtext}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: activo ? colors.primary : colors.subtext },
                    activo && styles.tabTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* CONTENIDO MODULAR */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* VISTAS DE ATLETA */}
        {!esEntrenador && (
          <>
            {seccionActiva === "motivacion" && <MotivacionView />}

            {seccionActiva === "fisico" && (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Plan de Entrenamiento Físico
                </Text>
                <Text style={[styles.cardDesc, { color: colors.subtext }]}>
                  Aquí se mostrarán tus microciclos, series y ejercicios
                  asignados por tu entrenador.
                </Text>
              </View>
            )}

            {seccionActiva === "nutricional" && (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Plan Nutricional Personalizado
                </Text>
                <Text style={[styles.cardDesc, { color: colors.subtext }]}>
                  Consulta tu distribución de calorías, hidratación y
                  recomendaciones dietéticas.
                </Text>
              </View>
            )}

            {seccionActiva === "logros" && (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Medallero y Marcas Personales
                </Text>
                <Text style={[styles.cardDesc, { color: colors.subtext }]}>
                  Historial de marcas superadas y reconocimientos en
                  competencias del instituto.
                </Text>
              </View>
            )}
          </>
        )}

        {/* VISTAS DE ENTRENADOR */}
        {esEntrenador && (
          <>
            {seccionActiva === "personales" && (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Logros del Cuerpo Técnico
                </Text>
                <Text style={[styles.cardDesc, { color: colors.subtext }]}>
                  Certificaciones, reconocimientos e hitos alcanzados como
                  entrenador.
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
                  Logros de Atletas a Cargo
                </Text>
                <Text style={[styles.cardDesc, { color: colors.subtext }]}>
                  Seguimiento de podios y clasificaciones obtenidas por tus
                  atletas.
                </Text>
              </View>
            )}

            {seccionActiva === "estadisticas" && (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Métricas y Rendimiento General
                </Text>
                <Text style={[styles.cardDesc, { color: colors.subtext }]}>
                  Gráficas comparativas de evolución física y asistencia grupal.
                </Text>
              </View>
            )}
          </>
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
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
  },
  tabTextActive: {
    fontWeight: "700",
  },
  scrollArea: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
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
