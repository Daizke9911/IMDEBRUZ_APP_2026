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

interface MetricasAtleta {
  peso: number;
  estatura: number;
  imc: number;
  estadoImc: string;
  evaluacionesCompletadas: number;
  rachaDias: number;
  registroHoy: boolean;
}

export default function AtletaDashboard() {
  const router = useRouter();
  const [nombre, setNombre] = useState("Atleta");
  const [apellido, setApellido] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [metricas, setMetricas] = useState<MetricasAtleta>({
    peso: 0,
    estatura: 0,
    imc: 0,
    estadoImc: "Normal",
    evaluacionesCompletadas: 0,
    rachaDias: 0,
    registroHoy: false,
  });

  const cargarDatos = async () => {
    try {
      const storedNombre = await AsyncStorage.getItem("nombre");
      const storedApellido = await AsyncStorage.getItem("apellido");
      if (storedNombre) setNombre(storedNombre);
      if (storedApellido) setApellido(storedApellido);

      // Aquí se conecta el endpoint real de Laravel: GET /api/v1/atleta/resumen
      setMetricas({
        peso: 68.5,
        estatura: 1.74,
        imc: 22.6,
        estadoImc: "Saludable",
        evaluacionesCompletadas: 4,
        rachaDias: 5,
        registroHoy: false,
      });
    } catch (error) {
      console.error("Error al cargar resumen del atleta:", error);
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
      {/* BIENVENIDA */}
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeInfo}>
          <Text style={styles.welcomeSubtitle}>Panel Deportivo</Text>
          <Text style={styles.welcomeTitle}>
            ¡Hola, {nombre} {apellido}!
          </Text>
          <View style={styles.badgeContainer}>
            <Ionicons name="fitness" size={13} color="#0284c7" />
            <Text style={styles.badgeText}>ATLETA FEDERADO</Text>
          </View>
        </View>

        <View style={styles.iconAvatar}>
          <Ionicons name="person-outline" size={28} color="#0284c7" />
        </View>
      </View>

      {/* BANNER DE CHECK-IN DIARIO / MOTIVACIÓN */}
      <TouchableOpacity
        style={styles.checkInCard}
        onPress={() => router.push("/(panel)/motivacion")}
        activeOpacity={0.85}
      >
        <View style={styles.checkInIconBg}>
          <Ionicons name="sparkles" size={24} color="#0284c7" />
        </View>
        <View style={styles.checkInTextWrapper}>
          <Text style={styles.checkInTitle}>
            {metricas.registroHoy
              ? "¡Energía registrada hoy!"
              : "¿Cómo te sientes hoy?"}
          </Text>
          <Text style={styles.checkInSub}>
            {metricas.registroHoy
              ? "Tu registro emocional y de fatiga está al día"
              : "Registra tu nivel de motivación y descanso"}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#0284c7" />
      </TouchableOpacity>

      {/* SNAPSHOT DE CONDICIÓN FÍSICA */}
      <Text style={styles.sectionHeader}>Ficha Física Actual</Text>
      <View style={styles.metricsGrid}>
        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#eff6ff" }]}>
            <Ionicons name="speedometer-outline" size={18} color="#0284c7" />
          </View>
          <Text style={styles.metricNumber}>{metricas.peso} kg</Text>
          <Text style={styles.metricLabel}>Peso Corporal</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#f0fdf4" }]}>
            <Ionicons name="resize-outline" size={18} color="#16a34a" />
          </View>
          <Text style={styles.metricNumber}>{metricas.estatura} m</Text>
          <Text style={styles.metricLabel}>Estatura</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#fef9c3" }]}>
            <Ionicons name="heart-outline" size={18} color="#ca8a04" />
          </View>
          <Text style={styles.metricNumber}>{metricas.imc}</Text>
          <Text style={styles.metricLabel}>IMC ({metricas.estadoImc})</Text>
        </View>

        <View style={styles.metricCard}>
          <View style={[styles.metricIconBg, { backgroundColor: "#faf5ff" }]}>
            <Ionicons name="flame-outline" size={18} color="#9333ea" />
          </View>
          <Text style={styles.metricNumber}>{metricas.rachaDias} días</Text>
          <Text style={styles.metricLabel}>Racha Activa</Text>
        </View>
      </View>

      {/* PRÓXIMO ENTRENAMIENTO ASIGNADO */}
      <Text style={styles.sectionHeader}>Tu Próxima Sesión</Text>
      <View style={styles.trainingCard}>
        <View style={styles.trainingHeader}>
          <View style={styles.trainingTag}>
            <Ionicons name="calendar-outline" size={13} color="#0284c7" />
            <Text style={styles.trainingTagText}>Hoy • 4:00 PM</Text>
          </View>
          <Text style={styles.trainingLocation}>Pista Municipal</Text>
        </View>

        <Text style={styles.trainingTitle}>
          Test de Velocidad y Resistencia Anaeróbica
        </Text>
        <Text style={styles.trainingCoach}>
          Asignado por: <Text style={styles.coachBold}>Prof. Entrenador</Text>
        </Text>

        <View style={styles.trainingFooter}>
          <Ionicons name="information-circle-outline" size={16} color="#64748b" />
          <Text style={styles.trainingNote}>
            Llevar calzado de pista e hidratación
          </Text>
        </View>
      </View>

      {/* ACCIONES RÁPIDAS */}
      <Text style={styles.sectionHeader}>Accesos Rápidos</Text>
      <View style={styles.quickActionsRow}>
        <TouchableOpacity
          style={styles.quickActionCard}
          onPress={() => router.push("/(panel)/estadisticas")}
          activeOpacity={0.8}
        >
          <View style={[styles.quickIconCircle, { backgroundColor: "#e0f2fe" }]}>
            <Ionicons name="stats-chart" size={22} color="#0284c7" />
          </View>
          <Text style={styles.quickActionTitle}>Mi Progreso</Text>
          <Text style={styles.quickActionSub}>Gráficas y marcas</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionCard}
          onPress={() => router.push("/(panel)/perfil")}
          activeOpacity={0.8}
        >
          <View style={[styles.quickIconCircle, { backgroundColor: "#f0fdf4" }]}>
            <Ionicons name="person-circle-outline" size={22} color="#16a34a" />
          </View>
          <Text style={styles.quickActionTitle}>Ficha Atleta</Text>
          <Text style={styles.quickActionSub}>Datos personales</Text>
        </TouchableOpacity>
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
    paddingBottom: 90,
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
    marginBottom: 14,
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
  checkInCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f9ff",
    borderWidth: 1.5,
    borderColor: "#bae6fd",
    padding: 14,
    borderRadius: 14,
    marginBottom: 18,
  },
  checkInIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  checkInTextWrapper: {
    flex: 1,
  },
  checkInTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0369a1",
  },
  checkInSub: {
    fontSize: 11,
    color: "#0284c7",
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 10,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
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
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  metricNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
  },
  metricLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
    marginTop: 2,
  },
  trainingCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 18,
  },
  trainingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  trainingTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f9ff",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  trainingTagText: {
    color: "#0284c7",
    fontSize: 11,
    fontWeight: "700",
  },
  trainingLocation: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748b",
  },
  trainingTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 2,
  },
  trainingCoach: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
  },
  coachBold: {
    color: "#334155",
    fontWeight: "600",
  },
  trainingFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    marginTop: 12,
    paddingTop: 8,
    gap: 6,
  },
  trainingNote: {
    fontSize: 11,
    color: "#64748b",
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  quickIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  quickActionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#0f172a",
  },
  quickActionSub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
});