import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/context/ThemeContext";

interface DashboardMetricas {
  totalAtletas: number;
  evaluacionesMes: number;
  alertasFisicas: number;
  sesionesHoy: number;
}

export default function EntrenadorDashboard() {
  const router = useRouter();
  const { colors } = useTheme();

  const [nombre, setNombre] = useState("Entrenador");
  const [apellido, setApellido] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [metricas, setMetricas] = useState<DashboardMetricas>({
    totalAtletas: 0,
    evaluacionesMes: 0,
    alertasFisicas: 0,
    sesionesHoy: 0,
  });

  const cargarDatos = async () => {
    try {
      const storedNombre = await AsyncStorage.getItem("nombre");
      const storedApellido = await AsyncStorage.getItem("apellido");
      if (storedNombre) setNombre(storedNombre);
      if (storedApellido) setApellido(storedApellido);

      setMetricas({
        totalAtletas: 18,
        evaluacionesMes: 12,
        alertasFisicas: 2,
        sesionesHoy: 1,
      });
    } catch (error) {
      console.error("Error al cargar resumen del entrenador:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    cargarDatos();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      {/* TARJETA DE BIENVENIDA */}
      <View
        style={[
          styles.welcomeCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.welcomeInfo}>
          <Text style={[styles.welcomeSubtitle, { color: colors.subtext }]}>
            Panel Técnico
          </Text>
          <Text style={[styles.welcomeTitle, { color: colors.text }]}>
            Prof. {nombre} {apellido}
          </Text>
          <View
            style={[
              styles.badgeContainer,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="shield-checkmark"
              size={13}
              color={colors.primary}
            />
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              ENTRENADOR PRINCIPAL
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.iconAvatar,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="clipboard-outline" size={28} color={colors.primary} />
        </View>
      </View>

      {/* CUADRÍCULA DE MÉTRICAS (2 COLUMNAS RESUELTAS) */}
      <View style={styles.metricsGrid}>
        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.metricIconBg,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons name="people" size={20} color={colors.primary} />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.totalAtletas}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Atletas Activos
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#f0fdf4" }]}>
            <Ionicons name="fitness" size={20} color="#16a34a" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.evaluacionesMes}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Evaluaciones (Mes)
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#fef2f2" }]}>
            <Ionicons name="warning" size={20} color="#ef4444" />
          </View>
          <Text style={[styles.metricNumber, { color: "#ef4444" }]}>
            {metricas.alertasFisicas}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Alertas / Fatiga
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#faf5ff" }]}>
            <Ionicons name="calendar" size={20} color="#9333ea" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.sesionesHoy}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Sesiones Hoy
          </Text>
        </View>
      </View>

      {/* ACCIONES DE CAMPO */}
      <Text style={[styles.sectionHeader, { color: colors.text }]}>
        Acciones de Campo
      </Text>
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[
            styles.actionButtonPrimary,
            { backgroundColor: colors.primary, shadowColor: colors.primary },
          ]}
          onPress={() => router.push("/(panel)/evaluaciones")}
          activeOpacity={0.8}
        >
          <View style={styles.actionIconCircle}>
            <Ionicons name="add-circle" size={24} color="#ffffff" />
          </View>
          <View style={styles.actionTextWrapper}>
            <Text style={styles.actionPrimaryTitle}>
              Nueva Evaluación Física
            </Text>
            <Text style={styles.actionPrimarySub}>
              Registrar antropometría, test y marcas
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ffffff" />
        </TouchableOpacity>

        <View style={styles.secondaryActionsRow}>
          <TouchableOpacity
            style={[
              styles.actionCardSecondary,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => router.push("/(panel)/atletas")}
            activeOpacity={0.8}
          >
            <Ionicons name="list-outline" size={24} color={colors.primary} />
            <Text style={[styles.actionSecondaryTitle, { color: colors.text }]}>
              Lista de Atletas
            </Text>
            <Text
              style={[styles.actionSecondarySub, { color: colors.subtext }]}
            >
              Fichas técnicas y estados
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionCardSecondary,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => router.push("/(panel)/estadisticas")}
            activeOpacity={0.8}
          >
            <Ionicons
              name="bar-chart-outline"
              size={24}
              color={colors.primary}
            />
            <Text style={[styles.actionSecondaryTitle, { color: colors.text }]}>
              Rendimiento
            </Text>
            <Text
              style={[styles.actionSecondarySub, { color: colors.subtext }]}
            >
              Comparativas grupales
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* PLANIFICACIÓN DEL DÍA */}
      <Text style={[styles.sectionHeader, { color: colors.text }]}>
        Planificación del Día
      </Text>
      <View
        style={[
          styles.scheduleCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.scheduleHeader}>
          <View
            style={[
              styles.scheduleTimeTag,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons name="time-outline" size={14} color={colors.primary} />
            <Text style={[styles.scheduleTimeText, { color: colors.primary }]}>
              4:00 PM - 6:00 PM
            </Text>
          </View>
          <Text style={[styles.scheduleCategory, { color: colors.subtext }]}>
            Juvenil A / Atletismo
          </Text>
        </View>

        <Text style={[styles.scheduleTitle, { color: colors.text }]}>
          Test de Velocidad y Resistencia Anaeróbica
        </Text>
        <Text style={[styles.schedulePlace, { color: colors.subtext }]}>
          Pista de Atletismo Municipal
        </Text>

        <View
          style={[styles.scheduleFooter, { borderTopColor: colors.border }]}
        >
          <View style={styles.avatarGroup}>
            <Ionicons name="people-circle" size={22} color={colors.subtext} />
            <Text style={[styles.avatarGroupText, { color: colors.subtext }]}>
              14 Atletas convocados
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 95,
  },
  welcomeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 16,
  },
  welcomeInfo: {
    flex: 1,
  },
  welcomeSubtitle: {
    fontSize: 12,
    fontWeight: "600",
  },
  welcomeTitle: {
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 2,
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 6,
    gap: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  iconAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: 20,
  },
  metricCard: {
    width: "48%",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  metricIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  metricNumber: {
    fontSize: 22,
    fontWeight: "bold",
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  actionsContainer: {
    gap: 10,
    marginBottom: 20,
  },
  actionButtonPrimary: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  actionIconCircle: {
    marginRight: 12,
  },
  actionTextWrapper: {
    flex: 1,
  },
  actionPrimaryTitle: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
  },
  actionPrimarySub: {
    color: "#ffffff",
    opacity: 0.85,
    fontSize: 11,
    marginTop: 2,
  },
  secondaryActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionCardSecondary: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionSecondaryTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 8,
  },
  actionSecondarySub: {
    fontSize: 11,
    marginTop: 2,
  },
  scheduleCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  scheduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  scheduleTimeTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  scheduleTimeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  scheduleCategory: {
    fontSize: 11,
    fontWeight: "600",
  },
  scheduleTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 2,
  },
  schedulePlace: {
    fontSize: 12,
    marginTop: 4,
  },
  scheduleFooter: {
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 8,
  },
  avatarGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  avatarGroupText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
