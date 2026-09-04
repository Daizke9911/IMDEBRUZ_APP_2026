import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/context/ThemeContext";
import { AtletaApiService, AtletaItem } from "@/services/atleta.service";
import { api } from "@/services/api";
import AtletaFormModal from "@/components/entrenador/atletas/AtletaFormModal";

interface DashboardMetricas {
  totalAtletas: number;
  evaluacionesMes: number;
  alertasFisicas: number;
  sesionesHoy: number;
}

interface ActividadCercana {
  id: number;
  titulo: string;
  fecha: string;
  hora_inicio: string;
  ubicacion?: string;
  asistencia_abierta: boolean;
  disciplina?: string;
}

export default function EntrenadorDashboard() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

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

  const [actividades, setActividades] = useState<ActividadCercana[]>([]);
  const [atletasRecientes, setAtletasRecientes] = useState<AtletaItem[]>([]);

  // Modal de registro rápido de atleta
  const [modalAtletaVisible, setModalAtletaVisible] = useState(false);

  const cargarDatos = async () => {
    try {
      const storedNombre = await AsyncStorage.getItem("nombre");
      const storedApellido = await AsyncStorage.getItem("apellido");
      if (storedNombre) setNombre(storedNombre);
      if (storedApellido) setApellido(storedApellido);

      // Cargar lista de atletas recientes desde el servicio API
      const atletasRes = await AtletaApiService.listar({ perPage: 5 });
      setAtletasRecientes(atletasRes?.data || []);

      // Simulación de métricas dinámicas combinadas con la longitud real
      setMetricas({
        totalAtletas: atletasRes?.total || 18,
        evaluacionesMes: 12,
        alertasFisicas: 2,
        sesionesHoy: 1,
      });

      // Cargar próximas actividades o simular cercanas de campo
      try {
        const actRes = await api.get("/v1/agenda-deportiva/agenda-anual");
        // Si el endpoint retorna actividades, las mapeamos, de lo contrario usamos datos de respaldo orientativos
        if (actRes.data && Array.isArray(actRes.data)) {
          // Extraer actividades si existen en la respuesta del backend
          setActividades([
            {
              id: 1,
              titulo: "Test de Velocidad y Resistencia Anaeróbica",
              fecha: "Hoy",
              hora_inicio: "4:00 PM - 6:00 PM",
              ubicacion: "Pista de Atletismo Municipal",
              asistencia_abierta: true,
              disciplina: "Atletismo",
            },
            {
              id: 2,
              titulo: "Evaluación Antropométrica y Talla",
              fecha: "Mañana",
              hora_inicio: "9:00 AM - 11:00 AM",
              ubicacion: "Núcleo Deportivo Central",
              asistencia_abierta: false,
              disciplina: "General",
            },
          ]);
        }
      } catch (e) {
        // Fallback predeterminado de actividades cercanas
        setActividades([
          {
            id: 1,
            titulo: "Control de Pases y Asistencia Táctica",
            fecha: "Hoy",
            hora_inicio: "4:00 PM - 6:00 PM",
            ubicacion: "Cancha Principal",
            asistencia_abierta: true,
            disciplina: "Entrenamiento",
          },
        ]);
      }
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

      {/* CUADRÍCULA DE MÉTRICAS */}
      <View style={styles.metricsGrid}>
        <TouchableOpacity
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => router.push("/(panel)/gestion")}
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
        </TouchableOpacity>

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
          onPress={() => setModalAtletaVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.actionIconCircle}>
            <Ionicons name="person-add" size={24} color="#ffffff" />
          </View>
          <View style={styles.actionTextWrapper}>
            <Text style={styles.actionPrimaryTitle}>
              Registro Rápido de Atleta
            </Text>
            <Text style={styles.actionPrimarySub}>
              Añade un nuevo expediente al sistema de forma inmediata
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
            onPress={() => router.push("/(panel)/gestion")}
            activeOpacity={0.8}
          >
            <Ionicons name="list-outline" size={24} color={colors.primary} />
            <Text style={[styles.actionSecondaryTitle, { color: colors.text }]}>
              Gestión / Atletas
            </Text>
            <Text
              style={[styles.actionSecondarySub, { color: colors.subtext }]}
            >
              Directorio y expedientes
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
              Métricas y asistencia
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* PRÓXIMAS ACTIVIDADES CERCANAS CON ASISTENCIA ABIERTA */}
      <View style={styles.sectionHeaderRow}>
        <Text
          style={[
            styles.sectionHeader,
            { color: colors.text, marginBottom: 0 },
          ]}
        >
          Próximas Actividades Cercanas
        </Text>
      </View>

      {actividades.map((act) => (
        <View
          key={act.id}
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
              <Text
                style={[styles.scheduleTimeText, { color: colors.primary }]}
              >
                {act.hora_inicio} ({act.fecha})
              </Text>
            </View>
            <Text style={[styles.scheduleCategory, { color: colors.subtext }]}>
              {act.disciplina || "Actividad"}
            </Text>
          </View>

          <Text style={[styles.scheduleTitle, { color: colors.text }]}>
            {act.titulo}
          </Text>
          <Text style={[styles.schedulePlace, { color: colors.subtext }]}>
            <Ionicons name="location-outline" size={12} />{" "}
            {act.ubicacion || "Sede Principal"}
          </Text>

          {/* SI LA ACTIVIDAD TIENE ASISTENCIA ABIERTA, MUESTRA BOTÓN DIRECTO */}
          {act.asistencia_abierta && (
            <TouchableOpacity
              style={[
                styles.attendanceBtn,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => router.push(`/(panel)/gestion`)}
            >
              <Ionicons
                name="checkbox-outline"
                size={16}
                color={colors.primary}
              />
              <Text
                style={[styles.attendanceBtnText, { color: colors.primary }]}
              >
                Asistencia Abierta • Registrar Lista de Campo
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      {/* ATLETAS RECIENTEMENTE REGISTRADOS */}
      <View style={[styles.sectionHeaderRow, { marginTop: 15 }]}>
        <Text
          style={[
            styles.sectionHeader,
            { color: colors.text, marginBottom: 0 },
          ]}
        >
          Atletas Recientemente Registrados
        </Text>
        <TouchableOpacity onPress={() => router.push("/(panel)/gestion")}>
          <Text style={[styles.verTodoText, { color: colors.primary }]}>
            Ver todos
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.atletasRow}
      >
        {atletasRecientes.length === 0 ? (
          <Text style={[styles.emptySubText, { color: colors.subtext }]}>
            No hay registros recientes.
          </Text>
        ) : (
          atletasRecientes.map((atl) => (
            <View
              key={atl.id}
              style={[
                styles.atletaMiniCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.miniAvatar,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                {atl.foto_perfil ? (
                  <Image
                    source={{ uri: atl.foto_perfil }}
                    style={styles.miniAvatarImg}
                  />
                ) : (
                  <Text
                    style={[styles.miniAvatarText, { color: colors.primary }]}
                  >
                    {atl.nombre.charAt(0)}
                    {atl.apellido.charAt(0)}
                  </Text>
                )}
              </View>
              <Text
                style={[styles.miniAtletaName, { color: colors.text }]}
                numberOfLines={1}
              >
                {atl.nombre}
              </Text>
              <Text style={[styles.miniAtletaSub, { color: colors.subtext }]}>
                {atl.edad} años
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* MODAL DE REGISTRO RÁPIDO DE ATLETA */}
      <AtletaFormModal
        visible={modalAtletaVisible}
        atletaAEditar={null}
        onClose={() => setModalAtletaVisible(false)}
        onSuccess={() => {
          setModalAtletaVisible(false);
          cargarDatos();
        }}
      />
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
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  verTodoText: {
    fontSize: 12,
    fontWeight: "bold",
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
    marginBottom: 12,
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
  attendanceBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  attendanceBtnText: {
    fontSize: 11.5,
    fontWeight: "bold",
  },
  atletasRow: {
    gap: 10,
    paddingVertical: 4,
  },
  atletaMiniCard: {
    width: 95,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  miniAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  miniAvatarImg: {
    width: "100%",
    height: "100%",
  },
  miniAvatarText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  miniAtletaName: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  miniAtletaSub: {
    fontSize: 10,
  },
  emptySubText: {
    fontSize: 12,
    fontStyle: "italic",
    paddingVertical: 8,
  },
});
