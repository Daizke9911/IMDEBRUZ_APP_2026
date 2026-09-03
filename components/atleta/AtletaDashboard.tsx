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
  const { colors } = useTheme();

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
      {/* BIENVENIDA */}
      <View
        style={[
          styles.welcomeCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.welcomeInfo}>
          <Text style={[styles.welcomeSubtitle, { color: colors.subtext }]}>
            Panel Deportivo
          </Text>
          <Text style={[styles.welcomeTitle, { color: colors.text }]}>
            ¡Hola, {nombre} {apellido}!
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
            <Ionicons name="fitness" size={13} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              ATLETA FEDERADO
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
          <Ionicons name="person-outline" size={28} color={colors.primary} />
        </View>
      </View>

      {/* BANNER DE CHECK-IN DIARIO */}
      <TouchableOpacity
        style={[
          styles.checkInCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.primary,
          },
        ]}
        onPress={() => router.push("/(panel)/motivacion")}
        activeOpacity={0.85}
      >
        <View
          style={[
            styles.checkInIconBg,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="sparkles" size={22} color={colors.primary} />
        </View>
        <View style={styles.checkInTextWrapper}>
          <Text style={[styles.checkInTitle, { color: colors.primary }]}>
            {metricas.registroHoy
              ? "¡Energía registrada hoy!"
              : "¿Cómo te sientes hoy?"}
          </Text>
          <Text style={[styles.checkInSub, { color: colors.subtext }]}>
            {metricas.registroHoy
              ? "Tu registro emocional y de fatiga está al día"
              : "Registra tu nivel de motivación y descanso"}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.primary} />
      </TouchableOpacity>

      {/* CUADRÍCULA DE MÉTRICAS (2 COLUMNAS RESUELTAS) */}
      <Text style={[styles.sectionHeader, { color: colors.text }]}>
        Ficha Física Actual
      </Text>
      <View style={styles.metricsGrid}>
        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#eff6ff" }]}>
            <Ionicons name="speedometer-outline" size={18} color="#0284c7" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.peso} kg
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Peso Corporal
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#f0fdf4" }]}>
            <Ionicons name="resize-outline" size={18} color="#16a34a" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.estatura} m
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Estatura
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#fef9c3" }]}>
            <Ionicons name="heart-outline" size={18} color="#ca8a04" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.imc}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            IMC ({metricas.estadoImc})
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#faf5ff" }]}>
            <Ionicons name="flame-outline" size={18} color="#9333ea" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.rachaDias} días
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Racha Activa
          </Text>
        </View>
      </View>

      {/* PRÓXIMO ENTRENAMIENTO */}
      <Text style={[styles.sectionHeader, { color: colors.text }]}>
        Tu Próxima Sesión
      </Text>
      <View
        style={[
          styles.trainingCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.trainingHeader}>
          <View
            style={[
              styles.trainingTag,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons
              name="calendar-outline"
              size={13}
              color={colors.primary}
            />
            <Text style={[styles.trainingTagText, { color: colors.primary }]}>
              Hoy • 4:00 PM
            </Text>
          </View>
          <Text style={[styles.trainingLocation, { color: colors.subtext }]}>
            Pista Municipal
          </Text>
        </View>

        <Text style={[styles.trainingTitle, { color: colors.text }]}>
          Test de Velocidad y Resistencia Anaeróbica
        </Text>
        <Text style={[styles.trainingCoach, { color: colors.subtext }]}>
          Asignado por:{" "}
          <Text style={[styles.coachBold, { color: colors.text }]}>
            Prof. Entrenador
          </Text>
        </Text>

        <View
          style={[styles.trainingFooter, { borderTopColor: colors.border }]}
        >
          <Ionicons
            name="information-circle-outline"
            size={16}
            color={colors.subtext}
          />
          <Text style={[styles.trainingNote, { color: colors.subtext }]}>
            Llevar calzado de pista e hidratación
          </Text>
        </View>
      </View>

      {/* ACCIONES RÁPIDAS */}
      <Text style={[styles.sectionHeader, { color: colors.text }]}>
        Accesos Rápidos
      </Text>
      <View style={styles.quickActionsRow}>
        <TouchableOpacity
          style={[
            styles.quickActionCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => router.push("/(panel)/estadisticas")}
          activeOpacity={0.8}
        >
          <View
            style={[
              styles.quickIconCircle,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons name="stats-chart" size={22} color={colors.primary} />
          </View>
          <Text style={[styles.quickActionTitle, { color: colors.text }]}>
            Mi Progreso
          </Text>
          <Text style={[styles.quickActionSub, { color: colors.subtext }]}>
            Gráficas y marcas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickActionCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => router.push("/(panel)/perfil")}
          activeOpacity={0.8}
        >
          <View
            style={[styles.quickIconCircle, { backgroundColor: "#f0fdf4" }]}
          >
            <Ionicons name="person-circle-outline" size={22} color="#16a34a" />
          </View>
          <Text style={[styles.quickActionTitle, { color: colors.text }]}>
            Ficha Atleta
          </Text>
          <Text style={[styles.quickActionSub, { color: colors.subtext }]}>
            Datos personales
          </Text>
        </TouchableOpacity>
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
    marginBottom: 14,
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
  checkInCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    padding: 14,
    borderRadius: 14,
    marginBottom: 18,
  },
  checkInIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 1,
  },
  checkInTextWrapper: {
    flex: 1,
  },
  checkInTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  checkInSub: {
    fontSize: 11,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 10,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: 18,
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
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
  },
  trainingCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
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
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  trainingTagText: {
    fontSize: 11,
    fontWeight: "700",
  },
  trainingLocation: {
    fontSize: 11,
    fontWeight: "600",
  },
  trainingTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 2,
  },
  trainingCoach: {
    fontSize: 12,
    marginTop: 4,
  },
  coachBold: {
    fontWeight: "600",
  },
  trainingFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 8,
    gap: 6,
  },
  trainingNote: {
    fontSize: 11,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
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
  },
  quickActionSub: {
    fontSize: 11,
    marginTop: 2,
  },
});
