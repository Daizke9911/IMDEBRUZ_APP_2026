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
import { api } from "@/services/api";
import { PerfilService } from "@/services/perfil.service";
import { AtletaNutricionApiService } from "@/services/atletaNutricion.service";
import { MotivacionService } from "@/services/motivacion.service";

interface MetricasAtleta {
  peso: number;
  estatura: number;
  imc: number;
  estadoImc: string;
  rachaDias: number;
  registroHoy: boolean;
  fechaMedicion: string | null;
}

export default function AtletaDashboard() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [nombre, setNombre] = useState("Atleta");
  const [apellido, setApellido] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);
  const [disciplinas, setDisciplinas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [metricas, setMetricas] = useState<MetricasAtleta>({
    peso: 0,
    estatura: 0,
    imc: 0,
    estadoImc: "Sin datos",
    rachaDias: 0,
    registroHoy: false,
    fechaMedicion: null,
  });

  const resolverUrlFoto = (url?: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;

    const baseHost = api.defaults?.baseURL
      ? api.defaults.baseURL.replace(/\/api.*$/, "").replace(/\/v1.*$/, "")
      : "";
    const cleanPath = url.replace(/^\/?(public\/|storage\/)*/i, "");
    return baseHost
      ? `${baseHost}/storage/${cleanPath}`
      : `/storage/${cleanPath}`;
  };

  const formatearFecha = (fechaRaw?: string | null) => {
    if (!fechaRaw) return null;
    const limpia = fechaRaw.split("T")[0];
    const [y, m, d] = limpia.split("-");
    if (!y || !m || !d) return limpia;
    return `${d}/${m}/${y}`;
  };

  const cargarDatos = async () => {
    try {
      const storedNombre = await AsyncStorage.getItem("nombre");
      const storedApellido = await AsyncStorage.getItem("apellido");
      const storedFoto = await AsyncStorage.getItem("foto_perfil_url");
      const personaId = await AsyncStorage.getItem("persona_id");

      if (storedNombre) setNombre(storedNombre);
      if (storedApellido) setApellido(storedApellido);
      if (storedFoto) setFotoPerfil(storedFoto);

      const [perfilRes, nutricionRes, motivacionRes] = await Promise.allSettled(
        [
          PerfilService.getPerfil(),
          AtletaNutricionApiService.obtenerMiPlan(),
          MotivacionService.getEstadisticasAtleta({
            persona_id: personaId ? parseInt(personaId, 10) : undefined,
          }),
        ],
      );

      if (perfilRes.status === "fulfilled" && perfilRes.value?.data) {
        const p = perfilRes.value.data;
        if (p.nombre) setNombre(p.nombre);
        if (p.apellido) setApellido(p.apellido);
        if (p.foto_perfil_url || p.foto_perfil) {
          setFotoPerfil(p.foto_perfil_url || p.foto_perfil);
        }
        if (p.atleta?.disciplinas) {
          setDisciplinas(p.atleta.disciplinas);
        }
      }

      // 1. Datos físicos (Evaluación antropométrica del entrenador)
      let pesoReal = 0;
      let estaturaM = 0;
      let imcCalculado = 0;
      let estadoImc = "Sin datos";
      let fechaUltimaMedicion: string | null = null;

      if (nutricionRes.status === "fulfilled" && nutricionRes.value) {
        const evalFisica = nutricionRes.value.ultima_evaluacion;

        if (evalFisica) {
          pesoReal = Number(evalFisica.peso_kg) || 0;
          const estCm = Number(evalFisica.estatura_cm) || 0;

          // Convertir a metros si viene en cm
          estaturaM =
            estCm > 3
              ? Number((estCm / 100).toFixed(2))
              : Number(estCm.toFixed(2));

          if (pesoReal > 0 && estaturaM > 0) {
            imcCalculado = Number(
              (pesoReal / (estaturaM * estaturaM)).toFixed(1),
            );

            if (imcCalculado < 18.5) estadoImc = "Bajo peso";
            else if (imcCalculado < 25) estadoImc = "Saludable";
            else if (imcCalculado < 30) estadoImc = "Sobrepeso";
            else estadoImc = "Obesidad";
          }

          fechaUltimaMedicion = formatearFecha(evalFisica.fecha_evaluacion);
        }
      }

      // 2. Datos motivacionales y racha
      let rachaCalculada = 0;
      let yaRegistroHoy = false;

      if (motivacionRes.status === "fulfilled" && motivacionRes.value) {
        const motData = motivacionRes.value;
        rachaCalculada = motData.resumen?.racha ?? 0;

        const hoyStr = new Date().toISOString().split("T")[0];
        yaRegistroHoy = (motData.historial || []).some((item: any) =>
          item.created_at?.startsWith(hoyStr),
        );
      }

      setMetricas({
        peso: pesoReal,
        estatura: estaturaM,
        imc: imcCalculado,
        estadoImc,
        rachaDias: rachaCalculada,
        registroHoy: yaRegistroHoy,
        fechaMedicion: fechaUltimaMedicion,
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

  const uriFotoFinal = resolverUrlFoto(fotoPerfil);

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
      {/* BIENVENIDA / CARTA DE PRESENTACIÓN */}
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

          {/* DISCIPLINAS ASIGNADAS */}
          {disciplinas.length > 0 ? (
            <View style={styles.disciplinasWrapper}>
              {disciplinas.map((disc, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.badgeContainer,
                    {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="fitness-outline"
                    size={12}
                    color={colors.primary}
                  />
                  <Text style={[styles.badgeText, { color: colors.primary }]}>
                    {disc.toUpperCase()}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* FOTO DE PERFIL */}
        <View
          style={[
            styles.iconAvatar,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.border,
            },
          ]}
        >
          {uriFotoFinal ? (
            <Image
              source={{ uri: uriFotoFinal }}
              style={styles.avatarImg}
              resizeMode="cover"
            />
          ) : (
            <Ionicons name="person" size={26} color={colors.primary} />
          )}
        </View>
      </View>

      {/* BANNER DE CHECK-IN DIARIO (CAMBIA A TONO DORADO CUANDO COMPLETA EL REGISTRO) */}
      <TouchableOpacity
        style={[
          styles.checkInCard,
          metricas.registroHoy
            ? {
                backgroundColor: isDark ? "#451a03" : "#fefce8",
                borderColor: "#eab308",
              }
            : {
                backgroundColor: colors.card,
                borderColor: colors.primary,
              },
        ]}
        onPress={() =>
          router.push({
            pathname: "/(panel)/progreso",
            params: { seccion: "motivacion" },
          })
        }
        activeOpacity={0.85}
      >
        <View
          style={[
            styles.checkInIconBg,
            metricas.registroHoy
              ? {
                  backgroundColor: isDark ? "#78350f" : "#fef9c3",
                  borderColor: "#f59e0b",
                }
              : {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
          ]}
        >
          <Ionicons
            name={metricas.registroHoy ? "trophy" : "sparkles"}
            size={22}
            color={metricas.registroHoy ? "#d97706" : colors.primary}
          />
        </View>
        <View style={styles.checkInTextWrapper}>
          <Text
            style={[
              styles.checkInTitle,
              {
                color: metricas.registroHoy ? "#ca8a04" : colors.primary,
              },
            ]}
          >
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
        <Ionicons
          name="chevron-forward"
          size={20}
          color={metricas.registroHoy ? "#ca8a04" : colors.primary}
        />
      </TouchableOpacity>

      {/* CUADRÍCULA DE MÉTRICAS FÍSICAS */}
      <Text style={[styles.sectionHeader, { color: colors.text }]}>
        Ficha Física Actual
      </Text>
      <View style={styles.metricsGrid}>
        {/* 1. PESO CORPORAL */}
        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <View style={[styles.metricIconBg, { backgroundColor: "#eff6ff" }]}>
              <Ionicons name="speedometer-outline" size={18} color="#0284c7" />
            </View>
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.peso > 0 ? `${metricas.peso} kg` : "--"}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Peso Corporal
          </Text>
          <View style={styles.metricFooterRow}>
            <Ionicons
              name="calendar-outline"
              size={11}
              color={colors.subtext}
            />
            <Text style={[styles.metricDateText, { color: colors.subtext }]}>
              {metricas.fechaMedicion
                ? `Última: ${metricas.fechaMedicion}`
                : "Sin medición"}
            </Text>
          </View>
        </View>

        {/* 2. ESTATURA */}
        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <View style={[styles.metricIconBg, { backgroundColor: "#f0fdf4" }]}>
              <Ionicons name="resize-outline" size={18} color="#16a34a" />
            </View>
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.estatura > 0 ? `${metricas.estatura} m` : "--"}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Estatura
          </Text>
          <View style={styles.metricFooterRow}>
            <Ionicons
              name="calendar-outline"
              size={11}
              color={colors.subtext}
            />
            <Text style={[styles.metricDateText, { color: colors.subtext }]}>
              {metricas.fechaMedicion
                ? `Última: ${metricas.fechaMedicion}`
                : "Sin medición"}
            </Text>
          </View>
        </View>

        {/* 3. ÍNDICE DE MASA CORPORAL (IMC) */}
        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <View style={[styles.metricIconBg, { backgroundColor: "#fef9c3" }]}>
              <Ionicons name="heart-outline" size={18} color="#ca8a04" />
            </View>
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.imc > 0 ? metricas.imc : "--"}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            IMC ({metricas.imc > 0 ? metricas.estadoImc : "Sin datos"})
          </Text>
          <View style={styles.metricFooterRow}>
            <Ionicons name="fitness-outline" size={11} color={colors.subtext} />
            <Text style={[styles.metricDateText, { color: colors.subtext }]}>
              Índice Quetelet
            </Text>
          </View>
        </View>

        {/* 4. RACHA ACTIVA */}
        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.metricCardHeader}>
            <View style={[styles.metricIconBg, { backgroundColor: "#faf5ff" }]}>
              <Ionicons name="flame-outline" size={18} color="#9333ea" />
            </View>
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.rachaDias} {metricas.rachaDias === 1 ? "día" : "días"}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Racha Activa
          </Text>
          <View style={styles.metricFooterRow}>
            <Ionicons
              name={metricas.registroHoy ? "checkmark-circle" : "time-outline"}
              size={11}
              color={metricas.registroHoy ? "#16a34a" : colors.subtext}
            />
            <Text
              style={[
                styles.metricDateText,
                { color: metricas.registroHoy ? "#16a34a" : colors.subtext },
              ]}
            >
              {metricas.registroHoy ? "Completado hoy" : "Pendiente hoy"}
            </Text>
          </View>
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
          onPress={() =>
            router.push({
              pathname: "/(panel)/progreso",
              params: { seccion: "nutricional" },
            })
          }
          activeOpacity={0.8}
        >
          <View
            style={[
              styles.quickIconCircle,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons
              name="restaurant-outline"
              size={22}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.quickActionTitle, { color: colors.text }]}>
            Nutrición
          </Text>
          <Text style={[styles.quickActionSub, { color: colors.subtext }]}>
            Calorías y comidas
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
    marginRight: 10,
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
  disciplinasWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  iconAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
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
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
    justifyContent: "space-between",
  },
  metricCardHeader: {
    marginBottom: 6,
  },
  metricIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  metricNumber: {
    fontSize: 18,
    fontWeight: "bold",
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  metricFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  metricDateText: {
    fontSize: 10,
    fontWeight: "500",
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
