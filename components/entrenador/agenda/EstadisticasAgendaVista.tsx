import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import {
  AgendaService,
  EstadisticasEntrenadorData,
} from "@/services/agenda.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import EstadisticasAgendaSkeleton from "./skeleton/EstadisticasAgendaSkeleton";

export default function EstadisticasAgendaVista() {
  const { colors, isDark } = useTheme();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<EstadisticasEntrenadorData | null>(null);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      const data = await AgendaService.getEstadisticasEntrenador();
      setStats(data);
    } catch (error: any) {
      const serverError =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message;
      console.error("Detalle del error en estadísticas:", serverError);
    } finally {
      setLoading(false);
    }
  };

  // Recarga silenciosa en segundo plano para el Pull-to-Refresh
  const recargarSilencioso = useCallback(async () => {
    try {
      const data = await AgendaService.getEstadisticasEntrenador();
      setStats(data);
    } catch (error: any) {
      console.error("Error al refrescar estadísticas:", error?.message);
    }
  }, []);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  if (loading) {
    return <EstadisticasAgendaSkeleton />;
  }

  if (!stats || !stats.resumen) {
    return (
      <ScrollView
        contentContainerStyle={styles.emptyScrollContainer}
        refreshControl={refreshControl}
      >
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons name="bar-chart-outline" size={42} color={colors.subtext} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Sin Datos Registrados
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.subtext }]}>
            Aún no se registran listas de asistencia para la agenda de este
            ciclo.
          </Text>
        </View>
      </ScrollView>
    );
  }

  const {
    resumen,
    top_atletas,
    alertas_inasistencia,
    asistencia_mensual,
    entrenador,
  } = stats;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {/* TARJETA CABECERA DE DISCIPLINA */}
      <View
        style={[
          styles.headerCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.primary,
          },
        ]}
      >
        <View style={styles.headerTopRow}>
          <View
            style={[
              styles.disciplineBadge,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons name="medal-outline" size={13} color={colors.primary} />
            <Text style={[styles.disciplineText, { color: colors.primary }]}>
              {entrenador.disciplina}
            </Text>
          </View>

          <Text style={[styles.cycleText, { color: colors.subtext }]}>
            Ciclo {stats.agenda?.anio || new Date().getFullYear()}
          </Text>
        </View>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Rendimiento y Asistencia
        </Text>
        <Text style={[styles.headerSub, { color: colors.subtext }]}>
          Monitoreo técnico de pases de lista, constancia y respuesta de campo.
        </Text>
      </View>

      {/* CUADRÍCULA DE MÉTRICAS PRINCIPALES (2 COLUMNAS) */}
      <View style={styles.kpiGrid}>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <View
              style={[
                styles.kpiIconCircle,
                { backgroundColor: isDark ? "#3b0764" : "#faf5ff" },
              ]}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={isDark ? "#c084fc" : "#9333ea"}
              />
            </View>
            <Text
              style={[
                styles.kpiValue,
                { color: isDark ? "#c084fc" : "#9333ea" },
              ]}
            >
              {resumen.total_atletas_nomina}
            </Text>
          </View>
          <Text style={[styles.kpiLabel, { color: colors.text }]}>
            Atletas a Cargo
          </Text>
          <Text style={[styles.kpiSub, { color: colors.subtext }]}>
            Nómina activa del entrenador
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <View
              style={[
                styles.kpiIconCircle,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name="clipboard-outline"
                size={18}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.kpiValue, { color: colors.primary }]}>
              {resumen.cumplimiento_entrenador}%
            </Text>
          </View>
          <Text style={[styles.kpiLabel, { color: colors.text }]}>
            Cumplimiento Técnico
          </Text>
          <Text style={[styles.kpiSub, { color: colors.subtext }]}>
            {resumen.eventos_asistidos} de {resumen.total_eventos_convocados}{" "}
            listas
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <View
              style={[
                styles.kpiIconCircle,
                { backgroundColor: isDark ? "#451a03" : "#fef3c7" },
              ]}
            >
              <Ionicons
                name="people-outline"
                size={18}
                color={isDark ? "#fbbf24" : "#d97706"}
              />
            </View>
            <Text
              style={[
                styles.kpiValue,
                { color: isDark ? "#fbbf24" : "#d97706" },
              ]}
            >
              {resumen.total_comunidad_externa}
            </Text>
          </View>
          <Text style={[styles.kpiLabel, { color: colors.text }]}>
            Público / Externos
          </Text>
          <Text style={[styles.kpiSub, { color: colors.subtext }]}>
            Acompañantes y familias
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <View
              style={[
                styles.kpiIconCircle,
                { backgroundColor: isDark ? "#3b0764" : "#faf5ff" },
              ]}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={isDark ? "#c084fc" : "#9333ea"}
              />
            </View>
            <Text
              style={[
                styles.kpiValue,
                { color: isDark ? "#c084fc" : "#9333ea" },
              ]}
            >
              {resumen.total_atletas_nomina}
            </Text>
          </View>
          <Text style={[styles.kpiLabel, { color: colors.text }]}>
            Nómina Convocable
          </Text>
          <Text style={[styles.kpiSub, { color: colors.subtext }]}>
            Atletas en la disciplina
          </Text>
        </View>
      </View>

      {/* COMPORTAMIENTO MENSUAL */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Tendencia Mensual de Asistencia
          </Text>
          <Text style={[styles.sectionSub, { color: colors.subtext }]}>
            Porcentaje de presencia por mes
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.monthlyBarsScroll}
        >
          {asistencia_mensual.map((item) => {
            const porcentaje = Math.min(100, Math.max(0, item.porcentaje));
            const tieneDatos = item.total > 0;

            return (
              <View key={item.mes_numero} style={styles.barColumn}>
                <Text style={[styles.barValueText, { color: colors.subtext }]}>
                  {tieneDatos ? `${Math.round(porcentaje)}%` : "-"}
                </Text>

                <View
                  style={[styles.barTrack, { backgroundColor: colors.inputBg }]}
                >
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${porcentaje}%`,
                        backgroundColor:
                          porcentaje >= 80
                            ? isDark
                              ? "#4ade80"
                              : "#16a34a"
                            : porcentaje >= 50
                              ? colors.primary
                              : "#ef4444",
                      },
                    ]}
                  />
                </View>

                <Text style={[styles.barLabelText, { color: colors.text }]}>
                  {item.mes}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* RANKING DE COMPROMISO (TOP ATLETAS) */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="trophy-outline" size={17} color="#eab308" />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Ranking de Constancia
            </Text>
          </View>
          <Text style={[styles.sectionSub, { color: colors.subtext }]}>
            Atletas con mayor porcentaje de asistencia en eventos
          </Text>
        </View>

        {top_atletas.length === 0 ? (
          <Text style={[styles.emptySectionText, { color: colors.subtext }]}>
            No hay evaluaciones registradas para clasificar atletas.
          </Text>
        ) : (
          top_atletas.map((atleta, index) => {
            const medallaColor =
              index === 0
                ? "#eab308"
                : index === 1
                  ? "#94a3b8"
                  : index === 2
                    ? "#b45309"
                    : colors.subtext;

            return (
              <View
                key={atleta.atleta_id}
                style={[
                  styles.atletaRow,
                  { borderBottomColor: colors.border },
                  index === top_atletas.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View
                  style={[
                    styles.posBadge,
                    {
                      backgroundColor:
                        index < 3 ? `${medallaColor}20` : colors.inputBg,
                    },
                  ]}
                >
                  <Text style={[styles.posText, { color: medallaColor }]}>
                    #{index + 1}
                  </Text>
                </View>

                {atleta.foto_perfil_url ? (
                  <Image
                    source={{ uri: atleta.foto_perfil_url }}
                    style={styles.avatarImg}
                  />
                ) : (
                  <View
                    style={[
                      styles.avatarPlaceholder,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Text
                      style={[styles.avatarText, { color: colors.primary }]}
                    >
                      {atleta.nombre.charAt(0)}
                    </Text>
                  </View>
                )}

                <View style={styles.atletaMeta}>
                  <Text
                    style={[styles.atletaNombre, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {atleta.nombre}
                  </Text>
                  <Text style={[styles.atletaSub, { color: colors.subtext }]}>
                    {atleta.presentes} presentes de {atleta.total_eventos}{" "}
                    eventos
                  </Text>
                </View>

                <View style={styles.percentGroup}>
                  <Text
                    style={[
                      styles.percentNumber,
                      {
                        color:
                          atleta.porcentaje >= 80
                            ? isDark
                              ? "#4ade80"
                              : "#16a34a"
                            : colors.primary,
                      },
                    ]}
                  >
                    {atleta.porcentaje}%
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* RADAR DE INASISTENCIAS */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="alert-circle-outline" size={17} color="#ef4444" />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Radar de Inasistencias
            </Text>
          </View>
          <Text style={[styles.sectionSub, { color: colors.subtext }]}>
            Atletas con faltas o justificaciones médicas para seguimiento
          </Text>
        </View>

        {alertas_inasistencia.length === 0 ? (
          <View style={styles.radarClearBox}>
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color={isDark ? "#4ade80" : "#16a34a"}
            />
            <Text
              style={[
                styles.radarClearText,
                { color: isDark ? "#4ade80" : "#16a34a" },
              ]}
            >
              Excelente disciplina. No hay faltas registradas.
            </Text>
          </View>
        ) : (
          alertas_inasistencia.map((atleta) => (
            <View
              key={atleta.atleta_id}
              style={[
                styles.alertaCard,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.alertaTopRow}>
                <Text
                  style={[styles.alertaNombre, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {atleta.nombre}
                </Text>

                <View style={styles.pillsRow}>
                  {atleta.ausentes > 0 && (
                    <View style={styles.ausentePill}>
                      <Text style={styles.ausentePillText}>
                        {atleta.ausentes} Ausente(s)
                      </Text>
                    </View>
                  )}
                  {atleta.justificados > 0 && (
                    <View style={styles.justificadoPill}>
                      <Text style={styles.justificadoPillText}>
                        {atleta.justificados} Justificado(s)
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {atleta.ultima_nota ? (
                <View style={styles.notaBox}>
                  <Ionicons
                    name="chatbox-ellipses-outline"
                    size={13}
                    color={colors.subtext}
                  />
                  <Text
                    style={[styles.notaText, { color: colors.subtext }]}
                    numberOfLines={2}
                  >
                    "{atleta.ultima_nota}"
                  </Text>
                </View>
              ) : null}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    gap: 14,
  },
  emptyScrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyCard: {
    padding: 30,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
  },
  emptyDesc: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },
  headerCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  disciplineBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  disciplineText: {
    fontSize: 11,
    fontWeight: "800",
  },
  cycleText: {
    fontSize: 11,
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  headerSub: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  kpiCard: {
    width: "48.5%",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  kpiTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  kpiIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: "bold",
  },
  kpiLabel: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  kpiSub: {
    fontSize: 10.5,
  },
  sectionCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: "bold",
  },
  sectionSub: {
    fontSize: 11,
    marginTop: 2,
  },
  monthlyBarsScroll: {
    gap: 14,
    paddingVertical: 6,
  },
  barColumn: {
    alignItems: "center",
    width: 32,
    gap: 6,
  },
  barValueText: {
    fontSize: 9,
    fontWeight: "700",
  },
  barTrack: {
    width: 14,
    height: 90,
    borderRadius: 7,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    borderRadius: 7,
  },
  barLabelText: {
    fontSize: 10.5,
    fontWeight: "600",
  },
  emptySectionText: {
    fontSize: 12,
    textAlign: "center",
    paddingVertical: 14,
  },
  atletaRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  posBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  posText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  avatarImg: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 13,
    fontWeight: "bold",
  },
  atletaMeta: {
    flex: 1,
  },
  atletaNombre: {
    fontSize: 13,
    fontWeight: "700",
  },
  atletaSub: {
    fontSize: 10.5,
    marginTop: 1,
  },
  percentGroup: {
    alignItems: "flex-end",
  },
  percentNumber: {
    fontSize: 14,
    fontWeight: "bold",
  },
  radarClearBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
  },
  radarClearText: {
    fontSize: 12,
    fontWeight: "600",
  },
  alertaCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 6,
  },
  alertaTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  alertaNombre: {
    fontSize: 12.5,
    fontWeight: "700",
    flex: 1,
    marginRight: 6,
  },
  pillsRow: {
    flexDirection: "row",
    gap: 4,
  },
  ausentePill: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ausentePillText: {
    color: "#dc2626",
    fontSize: 9.5,
    fontWeight: "700",
  },
  justificadoPill: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  justificadoPillText: {
    color: "#d97706",
    fontSize: 9.5,
    fontWeight: "700",
  },
  notaBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  notaText: {
    fontSize: 11,
    fontStyle: "italic",
    flex: 1,
  },
});
