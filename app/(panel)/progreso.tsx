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
import AsyncStorage from "@react-native-async-storage/async-storage";
import MotivacionView from "@/components/atleta/MotivacionVista";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

export default function ProgresoScreen() {
  const params = useLocalSearchParams<{ seccion?: string }>();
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
      <View style={styles.loadingCenter}>
        <BackgroundWatermark opacity={0.06} />
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  const esEntrenador = rolActivo === "entrenador";

  // Pestañas superiores para Atleta
  const tabsAtleta = [
    { key: "fisico", label: "Plan Físico", icon: "barbell-outline" },
    { key: "nutricional", label: "Nutrición", icon: "restaurant-outline" },
    { key: "motivacion", label: "Motivación", icon: "sparkles-outline" },
    { key: "logros", label: "Logros", icon: "trophy-outline" },
  ];

  // Pestañas superiores para Entrenador
  const tabsEntrenador = [
    { key: "personales", label: "Logros Personales", icon: "medal-outline" },
    { key: "atletas", label: "Logros de Atletas", icon: "trophy-outline" },
    { key: "estadisticas", label: "Estadísticas", icon: "stats-chart-outline" },
  ];

  const tabsActuales = esEntrenador ? tabsEntrenador : tabsAtleta;

  return (
    <View style={styles.container}>
      {/* MARCA DE AGUA EN EL FONDO */}
      <BackgroundWatermark opacity={0.06} />

      {/* BARRA SUPERIOR DE SUBSECCIONES */}
      <View style={styles.tabHeader}>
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
                style={[styles.tabBtn, activo && styles.tabBtnActive]}
                onPress={() => setSeccionActiva(tab.key)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={tab.icon as any}
                  size={16}
                  color={activo ? "#0284c7" : "#64748b"}
                />
                <Text style={[styles.tabText, activo && styles.tabTextActive]}>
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
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  Plan de Entrenamiento Físico
                </Text>
                <Text style={styles.cardDesc}>
                  Aquí se mostrarán tus microciclos, series y ejercicios
                  asignados por tu entrenador.
                </Text>
              </View>
            )}

            {seccionActiva === "nutricional" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  Plan Nutricional Personalizado
                </Text>
                <Text style={styles.cardDesc}>
                  Consulta tu distribución de calorías, hidratación y
                  recomendaciones dietéticas.
                </Text>
              </View>
            )}

            {seccionActiva === "logros" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  Medallero y Marcas Personales
                </Text>
                <Text style={styles.cardDesc}>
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
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Logros del Cuerpo Técnico</Text>
                <Text style={styles.cardDesc}>
                  Certificaciones, reconocimientos e hitos alcanzados como
                  entrenador.
                </Text>
              </View>
            )}

            {seccionActiva === "atletas" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Logros de Atletas a Cargo</Text>
                <Text style={styles.cardDesc}>
                  Seguimiento de podios y clasificaciones obtenidas por tus
                  atletas.
                </Text>
              </View>
            )}

            {seccionActiva === "estadisticas" && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>
                  Métricas y Rendimiento General
                </Text>
                <Text style={styles.cardDesc}>
                  Gráficas comparativas de evolución física y asistencia grupal.
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  loadingCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  tabHeader: {
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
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
    backgroundColor: "#f1f5f9",
    gap: 6,
  },
  tabBtnActive: {
    backgroundColor: "#e0f2fe",
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
  },
  tabTextActive: {
    color: "#0284c7",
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
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    color: "#64748b",
    lineHeight: 18,
  },
});
