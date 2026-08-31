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

interface DashboardMetricas {
  totalAtletas: number;
  evaluacionesMes: number;
  alertasFisicas: number;
  sesionesHoy: number;
}

export default function EntrenadorDashboard() {
  const router = useRouter();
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

      // Aquí puedes conectar el endpoint real de Laravel: GET /api/v1/entrenador/resumen
      // Datos representativos iniciales:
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
        <ActivityIndicator size="large" color="#0284c7" />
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
          colors={["#0284c7"]}
        />
      }
    >
      {/* TARJETA DE BIENVENIDA */}
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeInfo}>
          <Text style={styles.welcomeSubtitle}>Panel Técnico</Text>
          <Text style={styles.welcomeTitle}>
            Prof. {nombre} {apellido}
          </Text>
          <View style={styles.badgeContainer}>
            <Ionicons name="shield-checkmark" size={13} color="#0284c7" />
            <Text style={styles.badgeText}>ENTRENADOR PRINCIPAL</Text>
          </View>
        </View>

        <View style={styles.iconAvatar}>
          <Ionicons name="clipboard-outline" size={28} color="#0284c7" />
        </View>
      </View>

      {/* CUADRÍCULA DE MÉTRICAS */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#eff6ff" }]}>
            <Ionicons name="people" size={20} color="#0284c7" />
          </View>
          <Text style={styles.metricNumber}>{metricas.totalAtletas}</Text>
          <Text style={styles.metricLabel}>Atletas Activos</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#f0fdf4" }]}>
            <Ionicons name="fitness" size={20} color="#16a34a" />
          </View>
          <Text style={styles.metricNumber}>{metricas.evaluacionesMes}</Text>
          <Text style={styles.metricLabel}>Evaluaciones (Mes)</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#fef2f2" }]}>
            <Ionicons name="warning" size={20} color="#ef4444" />
          </View>
          <Text style={[styles.metricNumber, { color: "#ef4444" }]}>
            {metricas.alertasFisicas}
          </Text>
          <Text style={styles.metricLabel}>Alertas / Fatiga</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#faf5ff" }]}>
            <Ionicons name="calendar" size={20} color="#9333ea" />
          </View>
          <Text style={styles.metricNumber}>{metricas.sesionesHoy}</Text>
          <Text style={styles.metricLabel}>Sesiones Hoy</Text>
        </View>
      </View>

      {/* ACCIONES RÁPIDAS */}
      <Text style={styles.sectionHeader}>Acciones de Campo</Text>
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.actionButtonPrimary}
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
            style={styles.actionCardSecondary}
            onPress={() => router.push("/(panel)/atletas")}
            activeOpacity={0.8}
          >
            <Ionicons name="list-outline" size={24} color="#0284c7" />
            <Text style={styles.actionSecondaryTitle}>Lista de Atletas</Text>
            <Text style={styles.actionSecondarySub}>
              Fichas técnicas y estados
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCardSecondary}
            onPress={() => router.push("/(panel)/estadisticas")}
            activeOpacity={0.8}
          >
            <Ionicons name="bar-chart-outline" size={24} color="#0284c7" />
            <Text style={styles.actionSecondaryTitle}>Rendimiento</Text>
            <Text style={styles.actionSecondarySub}>Comparativas grupales</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* PRÓXIMO ENTRENAMIENTO PROGRAMADO */}
      <Text style={styles.sectionHeader}>Planificación del Día</Text>
      <View style={styles.scheduleCard}>
        <View style={styles.scheduleHeader}>
          <View style={styles.scheduleTimeTag}>
            <Ionicons name="time-outline" size={14} color="#0284c7" />
            <Text style={styles.scheduleTimeText}>4:00 PM - 6:00 PM</Text>
          </View>
          <Text style={styles.scheduleCategory}>Juvenil A / Atletismo</Text>
        </View>

        <Text style={styles.scheduleTitle}>
          Test de Velocidad y Resistencia Anaeróbica
        </Text>
        <Text style={styles.schedulePlace}>Pista de Atletismo Municipal</Text>

        <View style={styles.scheduleFooter}>
          <View style={styles.avatarGroup}>
            <Ionicons name="people-circle" size={22} color="#64748b" />
            <Text style={styles.avatarGroupText}>14 Atletas convocados</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 90, // Espacio para evitar que el Bottom Tab Bar tape el contenido
  },
  welcomeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#e0f2fe",
    shadowColor: "#0284c7",
    shadowOpacity: 0.05,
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
    color: "#64748b",
  },
  welcomeTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 2,
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f9ff",
    borderWidth: 1,
    borderColor: "#bae6fd",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 6,
    gap: 4,
  },
  badgeText: {
    color: "#0284c7",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  iconAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    width: "48.5%",
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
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
    color: "#0f172a",
  },
  metricLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 10,
  },
  actionsContainer: {
    gap: 10,
    marginBottom: 20,
  },
  actionButtonPrimary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0284c7",
    padding: 16,
    borderRadius: 14,
    shadowColor: "#0284c7",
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
    color: "#e0f2fe",
    fontSize: 11,
    marginTop: 2,
  },
  secondaryActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionCardSecondary: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  actionSecondaryTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 8,
  },
  actionSecondarySub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  scheduleCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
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
    backgroundColor: "#f0f9ff",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  scheduleTimeText: {
    color: "#0284c7",
    fontSize: 11,
    fontWeight: "700",
  },
  scheduleCategory: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748b",
  },
  scheduleTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 2,
  },
  schedulePlace: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
  },
  scheduleFooter: {
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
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
    color: "#475569",
    fontWeight: "500",
  },
});
