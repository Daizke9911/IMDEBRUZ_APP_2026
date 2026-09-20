import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import {
  AgendaService,
  AgendaAnual,
  Actividad,
  DetalleActividadData,
} from "@/services/agenda.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import TomarAsistenciaModal from "@/components/entrenador/agenda/TomarAsistenciaModal";
import EstadisticasAgendaVista from "@/components/entrenador/agenda/EstadisticasAgendaVista";
import AgendaSkeleton from "./skeleton/AgendaSkeleton";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const MESES = [
  { id: 0, nombre: "Ene", completo: "Enero" },
  { id: 1, nombre: "Feb", completo: "Febrero" },
  { id: 2, nombre: "Mar", completo: "Marzo" },
  { id: 3, nombre: "Abr", completo: "Abril" },
  { id: 4, nombre: "May", completo: "Mayo" },
  { id: 5, nombre: "Jun", completo: "Junio" },
  { id: 6, nombre: "Jul", completo: "Julio" },
  { id: 7, nombre: "Ago", completo: "Agosto" },
  { id: 8, nombre: "Sep", completo: "Septiembre" },
  { id: 9, nombre: "Oct", completo: "Octubre" },
  { id: 10, nombre: "Nov", completo: "Noviembre" },
  { id: 11, nombre: "Dic", completo: "Diciembre" },
];

export default function AgendaAnualView() {
  const { colors, isDark } = useTheme();

  // Control de vista: 'agenda' o 'estadisticas'
  const [modoVista, setModoVista] = useState<"agenda" | "estadisticas">(
    "agenda",
  );

  const [loading, setLoading] = useState(true);
  const [agendaVigente, setAgendaVigente] = useState<AgendaAnual | null>(null);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [mesSeleccionado, setMesSeleccionado] = useState<number>(
    new Date().getMonth(),
  );

  const mesesScrollRef = useRef<ScrollView>(null);
  const tabLayouts = useRef<{ [key: number]: { x: number; width: number } }>(
    {},
  );

  // Modales
  const [modalVisible, setModalVisible] = useState(false);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [detalleActividad, setDetalleActividad] =
    useState<DetalleActividadData | null>(null);

  const [asistenciaModalVisible, setAsistenciaModalVisible] = useState(false);
  const [actividadParaAsistenciaId, setActividadParaAsistenciaId] = useState<
    number | null
  >(null);

  useEffect(() => {
    cargarAgenda();
  }, []);

  useEffect(() => {
    if (!loading && modoVista === "agenda") {
      const timer = setTimeout(() => {
        centrarMes(mesSeleccionado, true);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [loading, modoVista]);

  const cargarAgenda = async () => {
    try {
      setLoading(true);
      const vigente = await AgendaService.getAgendaVigente();
      setAgendaVigente(vigente);

      if (vigente) {
        const calData = await AgendaService.getCalendario(vigente.id);
        setActividades(calData.actividades || []);
      }
    } catch (error) {
      console.error("Error al cargar agenda anual:", error);
    } finally {
      setLoading(false);
    }
  };

  // Recarga silenciosa para Pull-to-Refresh
  const recargarSilencioso = useCallback(async () => {
    try {
      const vigente = await AgendaService.getAgendaVigente();
      setAgendaVigente(vigente);

      if (vigente) {
        const calData = await AgendaService.getCalendario(vigente.id);
        setActividades(calData.actividades || []);
      }
    } catch (error) {
      console.error("Error al refrescar agenda anual:", error);
    }
  }, []);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  const centrarMes = (mesId: number, animated = true) => {
    const layout = tabLayouts.current[mesId];
    if (layout && mesesScrollRef.current) {
      const targetX = Math.max(
        0,
        layout.x - SCREEN_WIDTH / 2 + layout.width / 2 + 16,
      );
      mesesScrollRef.current.scrollTo({ x: targetX, animated });
    }
  };

  const seleccionarMes = (mesId: number) => {
    setMesSeleccionado(mesId);
    centrarMes(mesId, true);
  };

  const handleVerDetalle = async (id: number) => {
    try {
      setLoadingDetalle(true);
      setModalVisible(true);
      const data = await AgendaService.getDetalleActividad(id);
      setDetalleActividad(data);
    } catch (error) {
      console.error("Error al obtener detalle de actividad:", error);
    } finally {
      setLoadingDetalle(false);
    }
  };

  const abrirTomaAsistencia = (id: number) => {
    setActividadParaAsistenciaId(id);
    setAsistenciaModalVisible(true);
  };

  const contarActividadesMes = (mesId: number) => {
    return actividades.filter((act) => {
      if (!act.fecha_inicio) return false;
      return new Date(act.fecha_inicio).getMonth() === mesId;
    }).length;
  };

  const parsearBloqueFecha = (inicio: string, fin?: string) => {
    const fInicio = new Date(inicio);
    const dia = fInicio.getDate().toString().padStart(2, "0");
    const mesNom = MESES[fInicio.getMonth()]?.nombre.toUpperCase() || "";

    let esRango = false;
    let diaFin = "";
    if (fin && fin !== inicio) {
      const fFin = new Date(fin);
      diaFin = fFin.getDate().toString().padStart(2, "0");
      esRango = true;
    }

    return { dia, mesNom, esRango, diaFin };
  };

  const formatearFechaCompleta = (inicio: string, fin?: string) => {
    const fInicio = new Date(inicio);
    const dIni = fInicio.getDate().toString().padStart(2, "0");
    const mIni = (fInicio.getMonth() + 1).toString().padStart(2, "0");

    if (!fin || inicio === fin) {
      return `${dIni}/${mIni}/${fInicio.getFullYear()}`;
    }

    const fFin = new Date(fin);
    const dFin = fFin.getDate().toString().padStart(2, "0");
    const mFin = (fFin.getMonth() + 1).toString().padStart(2, "0");
    return `${dIni}/${mIni} al ${dFin}/${mFin}/${fFin.getFullYear()}`;
  };

  const actividadesFiltradas = actividades.filter((act) => {
    if (!act.fecha_inicio) return false;
    return new Date(act.fecha_inicio).getMonth() === mesSeleccionado;
  });

  if (loading) {
    return <AgendaSkeleton />;
  }

  if (!agendaVigente) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.emptyScrollContainer}
        refreshControl={refreshControl}
      >
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.emptyIconCircle,
              { backgroundColor: colors.inputBg },
            ]}
          >
            <Ionicons
              name="calendar-outline"
              size={38}
              color={colors.subtext}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Sin Planificación Oficial
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.subtext }]}>
            No se encontró una agenda anual publicada para este periodo
            institucional.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {/* TARJETA CABECERA CON BOTÓN DE ESTADÍSTICAS */}
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.primary,
          },
        ]}
      >
        <View style={styles.heroTopRow}>
          <View style={styles.heroBadgeGroup}>
            <View
              style={[
                styles.heroDot,
                { backgroundColor: isDark ? "#4ade80" : "#16a34a" },
              ]}
            />
            <Text
              style={[
                styles.heroBadgeText,
                { color: isDark ? "#4ade80" : "#16a34a" },
              ]}
            >
              PLAN VIGENTE • {agendaVigente.anio}
            </Text>
          </View>

          {/* BOTÓN CONMUTADOR A ESTADÍSTICAS */}
          <TouchableOpacity
            style={[
              styles.statsActionBtn,
              {
                backgroundColor:
                  modoVista === "estadisticas"
                    ? colors.primary
                    : colors.primarySoft,
                borderColor: colors.border,
              },
            ]}
            onPress={() =>
              setModoVista(modoVista === "agenda" ? "estadisticas" : "agenda")
            }
            activeOpacity={0.75}
          >
            <Ionicons
              name={
                modoVista === "estadisticas"
                  ? "calendar-outline"
                  : "bar-chart-outline"
              }
              size={14}
              color={modoVista === "estadisticas" ? "#ffffff" : colors.primary}
            />
            <Text
              style={[
                styles.statsActionBtnText,
                {
                  color:
                    modoVista === "estadisticas" ? "#ffffff" : colors.primary,
                },
              ]}
            >
              {modoVista === "estadisticas" ? "Ver Agenda" : "Estadísticas"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.heroTitle, { color: colors.text }]}>
          {modoVista === "agenda"
            ? "Agenda Deportiva Anual"
            : "Rendimiento y Asistencia"}
        </Text>
        <Text style={[styles.heroSubtitle, { color: colors.subtext }]}>
          {modoVista === "agenda"
            ? "Calendario oficial de entrenamientos, chequeos técnicos y campeonatos."
            : "Métricas consolidadas de participación comunitaria y constancia atlética."}
        </Text>

        {modoVista === "agenda" && (
          <View
            style={[styles.heroStatsRow, { borderTopColor: colors.border }]}
          >
            <View style={styles.heroStatItem}>
              <Text style={[styles.heroStatNumber, { color: colors.primary }]}>
                {actividadesFiltradas.length}
              </Text>
              <Text style={[styles.heroStatLabel, { color: colors.subtext }]}>
                En {MESES[mesSeleccionado].nombre}
              </Text>
            </View>

            <View
              style={[
                styles.heroStatDivider,
                { backgroundColor: colors.border },
              ]}
            />

            <View style={styles.heroStatItem}>
              <Text style={[styles.heroStatNumber, { color: colors.text }]}>
                {
                  actividadesFiltradas.filter((a) => a.requiere_asistencia)
                    .length
                }
              </Text>
              <Text style={[styles.heroStatLabel, { color: colors.subtext }]}>
                Con Asistencia
              </Text>
            </View>

            <View
              style={[
                styles.heroStatDivider,
                { backgroundColor: colors.border },
              ]}
            />

            <View style={styles.heroStatItem}>
              <Text style={[styles.heroStatNumber, { color: colors.text }]}>
                {actividadesFiltradas.reduce(
                  (acc, a) => acc + (a.sub_actividades?.length || 0),
                  0,
                )}
              </Text>
              <Text style={[styles.heroStatLabel, { color: colors.subtext }]}>
                Subfases / Etapas
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* RENDER CONDICIONAL SEGÚN EL MODO SELECCIONADO */}
      {modoVista === "estadisticas" ? (
        <EstadisticasAgendaVista />
      ) : (
        <>
          {/* CARRUSEL DE MESES */}
          <ScrollView
            ref={mesesScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mesesScroll}
          >
            {MESES.map((mes) => {
              const activo = mesSeleccionado === mes.id;
              const esMesActualCalendario = mes.id === new Date().getMonth();
              const totalMes = contarActividadesMes(mes.id);

              return (
                <TouchableOpacity
                  key={mes.id}
                  onLayout={(event) => {
                    const { x, width } = event.nativeEvent.layout;
                    tabLayouts.current[mes.id] = { x, width };

                    if (mes.id === mesSeleccionado) {
                      const targetX = Math.max(
                        0,
                        x - SCREEN_WIDTH / 2 + width / 2 + 16,
                      );
                      mesesScrollRef.current?.scrollTo({
                        x: targetX,
                        animated: false,
                      });
                    }
                  }}
                  style={[
                    styles.mesTab,
                    {
                      backgroundColor: colors.card,
                      borderColor: activo ? colors.primary : colors.border,
                    },
                    activo && {
                      backgroundColor: colors.primary,
                      shadowColor: colors.primary,
                    },
                  ]}
                  onPress={() => seleccionarMes(mes.id)}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.mesTabNombre,
                      { color: activo ? "#ffffff" : colors.text },
                      activo && { fontWeight: "bold" },
                    ]}
                  >
                    {mes.nombre}
                  </Text>

                  {esMesActualCalendario && (
                    <View
                      style={[
                        styles.mesActualDot,
                        {
                          backgroundColor: activo ? "#ffffff" : colors.primary,
                        },
                      ]}
                    />
                  )}

                  {totalMes > 0 && (
                    <View
                      style={[
                        styles.mesBadgeCount,
                        {
                          backgroundColor: activo
                            ? "rgba(255,255,255,0.25)"
                            : colors.primarySoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.mesBadgeCountText,
                          { color: activo ? "#ffffff" : colors.primary },
                        ]}
                      >
                        {totalMes}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* ENCABEZADO DE SECCIÓN */}
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionHeading, { color: colors.text }]}>
              {MESES[mesSeleccionado].completo}
            </Text>
            <Text style={[styles.sectionCountBadge, { color: colors.subtext }]}>
              {actividadesFiltradas.length}{" "}
              {actividadesFiltradas.length === 1 ? "actividad" : "actividades"}
            </Text>
          </View>

          {/* LISTADO DE ACTIVIDADES */}
          {actividadesFiltradas.length === 0 ? (
            <View
              style={[
                styles.emptyMonthCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.emptyMonthIconCircle,
                  { backgroundColor: colors.inputBg },
                ]}
              >
                <Ionicons
                  name="calendar-clear-outline"
                  size={28}
                  color={colors.subtext}
                />
              </View>
              <Text style={[styles.emptyMonthTitle, { color: colors.text }]}>
                Sin eventos en este mes
              </Text>
              <Text style={[styles.emptyMonthSub, { color: colors.subtext }]}>
                No se programaron actividades durante{" "}
                {MESES[mesSeleccionado].completo}.
              </Text>
            </View>
          ) : (
            actividadesFiltradas.map((act) => {
              const colorNomenclatura =
                act.nomenclatura?.color_hex || colors.primary;
              const fechaData = parsearBloqueFecha(
                act.fecha_inicio,
                act.fecha_fin,
              );

              return (
                <TouchableOpacity
                  key={act.id}
                  style={[
                    styles.eventCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => handleVerDetalle(act.id)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.dateTicketBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.ticketMonth, { color: colors.primary }]}
                    >
                      {fechaData.mesNom}
                    </Text>
                    <Text style={[styles.ticketDay, { color: colors.text }]}>
                      {fechaData.dia}
                    </Text>
                    {fechaData.esRango && (
                      <Text
                        style={[styles.ticketRange, { color: colors.subtext }]}
                      >
                        al {fechaData.diaFin}
                      </Text>
                    )}
                  </View>

                  <View style={styles.eventInfo}>
                    <View style={styles.eventTopRow}>
                      <View
                        style={[
                          styles.categoryTag,
                          {
                            backgroundColor: `${colorNomenclatura}18`,
                            borderColor: `${colorNomenclatura}35`,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.categoryDot,
                            { backgroundColor: colorNomenclatura },
                          ]}
                        />
                        <Text
                          style={[
                            styles.categoryTagText,
                            { color: colorNomenclatura },
                          ]}
                          numberOfLines={1}
                        >
                          {act.nomenclatura?.nombre || "Evento General"}
                        </Text>
                      </View>

                      {act.requiere_asistencia && (
                        <View
                          style={[
                            styles.asistenciaBadge,
                            {
                              backgroundColor: isDark ? "#064e3b" : "#f0fdf4",
                              borderColor: isDark ? "#059669" : "#bbf7d0",
                            },
                          ]}
                        >
                          <Ionicons
                            name="shield-checkmark"
                            size={11}
                            color={isDark ? "#4ade80" : "#16a34a"}
                          />
                          <Text
                            style={[
                              styles.asistenciaBadgeText,
                              { color: isDark ? "#4ade80" : "#16a34a" },
                            ]}
                          >
                            Lista
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text
                      style={[styles.eventTitle, { color: colors.text }]}
                      numberOfLines={2}
                    >
                      {act.titulo}
                    </Text>

                    <View style={styles.eventFooterRow}>
                      {act.disciplinas && act.disciplinas.length > 0 ? (
                        <View style={styles.disciplinasStrip}>
                          <Ionicons
                            name="fitness-outline"
                            size={12}
                            color={colors.subtext}
                          />
                          <Text
                            style={[
                              styles.disciplinasText,
                              { color: colors.subtext },
                            ]}
                            numberOfLines={1}
                          >
                            {act.disciplinas.map((d) => d.nombre).join(" • ")}
                          </Text>
                        </View>
                      ) : null}

                      {act.sub_actividades &&
                        act.sub_actividades.length > 0 && (
                          <View
                            style={[
                              styles.subfasePill,
                              { backgroundColor: colors.primarySoft },
                            ]}
                          >
                            <Ionicons
                              name="git-branch-outline"
                              size={11}
                              color={colors.primary}
                            />
                            <Text
                              style={[
                                styles.subfasePillText,
                                { color: colors.primary },
                              ]}
                            >
                              {act.sub_actividades.length} Fases
                            </Text>
                          </View>
                        )}
                    </View>
                  </View>

                  <View
                    style={[
                      styles.arrowCircle,
                      { backgroundColor: colors.inputBg },
                    ]}
                  >
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={colors.subtext}
                    />
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </>
      )}

      {/* MODAL DE DETALLES */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />

          <View
            style={[
              styles.modalSheet,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.sheetHandle, { backgroundColor: colors.border }]}
            />

            <View
              style={[styles.modalHeader, { borderBottomColor: colors.border }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalHeaderTitle, { color: colors.text }]}>
                  Ficha de Actividad
                </Text>
                <Text
                  style={[styles.modalHeaderSub, { color: colors.subtext }]}
                >
                  Planificación deportiva institucional
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={[
                  styles.modalCloseBtn,
                  { backgroundColor: colors.inputBg },
                ]}
              >
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            {loadingDetalle || !detalleActividad ? (
              <View style={styles.modalLoadingBox}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text
                  style={[styles.modalLoadingText, { color: colors.subtext }]}
                >
                  Recuperando métricas...
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.modalContentScroll}
                contentContainerStyle={{ paddingBottom: 30 }}
                showsVerticalScrollIndicator={false}
              >
                <Text
                  style={[styles.modalActividadTitulo, { color: colors.text }]}
                >
                  {detalleActividad.actividad.titulo}
                </Text>

                {detalleActividad.actividad.descripcion ? (
                  <Text
                    style={[styles.modalDescripcion, { color: colors.subtext }]}
                  >
                    {detalleActividad.actividad.descripcion}
                  </Text>
                ) : null}

                {detalleActividad.actividad.requiere_asistencia &&
                  detalleActividad.estadoAsistencia === "Abierto" && (
                    <TouchableOpacity
                      style={[
                        styles.tomarAsistenciaBtn,
                        {
                          backgroundColor: colors.primary,
                          shadowColor: colors.primary,
                        },
                      ]}
                      onPress={() => {
                        setModalVisible(false);
                        abrirTomaAsistencia(detalleActividad.actividad.id);
                      }}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name="clipboard-outline"
                        size={19}
                        color="#ffffff"
                      />
                      <Text style={styles.tomarAsistenciaBtnText}>
                        Tomar Asistencia de Campo
                      </Text>
                    </TouchableOpacity>
                  )}

                <View style={styles.metricsGrid}>
                  <View
                    style={[
                      styles.metricBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color={colors.primary}
                    />
                    <Text
                      style={[styles.metricBoxLabel, { color: colors.subtext }]}
                    >
                      Fechas
                    </Text>
                    <Text
                      style={[styles.metricBoxValue, { color: colors.text }]}
                    >
                      {formatearFechaCompleta(
                        detalleActividad.actividad.fecha_inicio,
                        detalleActividad.actividad.fecha_fin,
                      )}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.metricBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="radio-outline"
                      size={18}
                      color={
                        detalleActividad.estadoAsistencia === "Abierto"
                          ? "#16a34a"
                          : colors.primary
                      }
                    />
                    <Text
                      style={[styles.metricBoxLabel, { color: colors.subtext }]}
                    >
                      Ventana Asistencia
                    </Text>
                    <Text
                      style={[
                        styles.metricBoxValue,
                        {
                          color:
                            detalleActividad.estadoAsistencia === "Abierto"
                              ? "#16a34a"
                              : colors.text,
                        },
                      ]}
                    >
                      {detalleActividad.estadoAsistencia}
                    </Text>
                  </View>
                </View>

                {detalleActividad.actividad.requiere_asistencia && (
                  <View
                    style={[
                      styles.attendanceSummaryCard,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.attendanceSummaryRow}>
                      <View>
                        <Text
                          style={[
                            styles.attendanceSummaryTitle,
                            { color: colors.text },
                          ]}
                        >
                          Participación Registrada
                        </Text>
                        <Text
                          style={[
                            styles.attendanceSummarySub,
                            { color: colors.subtext },
                          ]}
                        >
                          Atletas evaluados en listas
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.attendanceSummaryPercent,
                          { color: colors.primary },
                        ]}
                      >
                        {detalleActividad.porcentajeGlobal}%
                      </Text>
                    </View>

                    <View style={styles.attendanceFiguresRow}>
                      <View style={styles.figureItem}>
                        <Text
                          style={[styles.figureNumber, { color: colors.text }]}
                        >
                          {detalleActividad.totalAtletasPresentes}
                        </Text>
                        <Text
                          style={[
                            styles.figureLabel,
                            { color: colors.subtext },
                          ]}
                        >
                          Presentes
                        </Text>
                      </View>
                      <View style={styles.figureItem}>
                        <Text
                          style={[
                            styles.figureNumber,
                            { color: isDark ? "#4ade80" : "#16a34a" },
                          ]}
                        >
                          {detalleActividad.totalExternos}
                        </Text>
                        <Text
                          style={[
                            styles.figureLabel,
                            { color: colors.subtext },
                          ]}
                        >
                          Externos
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {detalleActividad.actividad.sub_actividades &&
                  detalleActividad.actividad.sub_actividades.length > 0 && (
                    <View style={styles.subFasesContainer}>
                      <Text
                        style={[
                          styles.subFasesSectionTitle,
                          { color: colors.text },
                        ]}
                      >
                        Etapas y Subfases (
                        {detalleActividad.actividad.sub_actividades.length})
                      </Text>
                      {detalleActividad.actividad.sub_actividades.map((sub) => (
                        <View
                          key={sub.id}
                          style={[
                            styles.subFaseRowCard,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <Ionicons
                            name="git-commit-outline"
                            size={16}
                            color={colors.primary}
                          />
                          <View style={{ flex: 1 }}>
                            <Text
                              style={[
                                styles.subFaseRowTitulo,
                                { color: colors.text },
                              ]}
                            >
                              {sub.titulo}
                            </Text>
                            <Text
                              style={[
                                styles.subFaseRowFecha,
                                { color: colors.subtext },
                              ]}
                            >
                              {formatearFechaCompleta(
                                sub.fecha_inicio,
                                sub.fecha_fin,
                              )}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* MODAL DE TOMA DE ASISTENCIA */}
      <TomarAsistenciaModal
        visible={asistenciaModalVisible}
        actividadId={actividadParaAsistenciaId}
        onClose={() => {
          setAsistenciaModalVisible(false);
          setActividadParaAsistenciaId(null);
        }}
        onSuccess={() => {
          cargarAgenda();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  emptyScrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  heroCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  heroBadgeGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  heroBadgeText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  statsActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 8,
    borderWidth: 1,
  },
  statsActionBtnText: {
    fontSize: 11,
    fontWeight: "700",
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  heroStatsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  heroStatItem: {
    alignItems: "center",
  },
  heroStatNumber: {
    fontSize: 16,
    fontWeight: "bold",
  },
  heroStatLabel: {
    fontSize: 10.5,
    marginTop: 1,
  },
  heroStatDivider: {
    width: 1,
    height: 22,
  },
  mesesScroll: {
    gap: 8,
    paddingBottom: 14,
  },
  mesTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  mesTabNombre: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  mesActualDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  mesBadgeCount: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 10,
  },
  mesBadgeCountText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: "700",
  },
  sectionCountBadge: {
    fontSize: 11.5,
    fontWeight: "500",
  },
  emptyCard: {
    padding: 30,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyDesc: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 10,
  },
  emptyMonthCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
  emptyMonthIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyMonthTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  emptyMonthSub: {
    fontSize: 11.5,
    marginTop: 3,
    textAlign: "center",
  },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  dateTicketBox: {
    width: 60,
    height: 66,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },
  ticketMonth: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  ticketDay: {
    fontSize: 20,
    fontWeight: "bold",
    lineHeight: 24,
  },
  ticketRange: {
    fontSize: 8.5,
    fontWeight: "600",
  },
  eventInfo: {
    flex: 1,
  },
  eventTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  categoryTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    maxWidth: 160,
  },
  categoryDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  categoryTagText: {
    fontSize: 10,
    fontWeight: "700",
  },
  asistenciaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  asistenciaBadgeText: {
    fontSize: 9.5,
    fontWeight: "700",
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
    marginBottom: 6,
  },
  eventFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  disciplinasStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  disciplinasText: {
    fontSize: 11,
    fontWeight: "500",
  },
  subfasePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  subfasePillText: {
    fontSize: 10,
    fontWeight: "700",
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
  },
  modalSheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: "82%",
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  modalHeaderSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 8,
  },
  modalLoadingBox: {
    padding: 40,
    alignItems: "center",
    gap: 10,
  },
  modalLoadingText: {
    fontSize: 12.5,
  },
  modalContentScroll: {
    marginTop: 14,
  },
  modalActividadTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    lineHeight: 23,
  },
  modalDescripcion: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  tomarAsistenciaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  tomarAsistenciaBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 14,
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  metricBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 3,
  },
  metricBoxLabel: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
  },
  metricBoxValue: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  attendanceSummaryCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  attendanceSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  attendanceSummaryTitle: {
    fontSize: 13.5,
    fontWeight: "bold",
  },
  attendanceSummarySub: {
    fontSize: 11,
    marginTop: 1,
  },
  attendanceSummaryPercent: {
    fontSize: 22,
    fontWeight: "bold",
  },
  attendanceFiguresRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "rgba(150, 150, 150, 0.15)",
    paddingTop: 10,
  },
  figureItem: {
    alignItems: "center",
  },
  figureNumber: {
    fontSize: 16,
    fontWeight: "bold",
  },
  figureLabel: {
    fontSize: 11,
    marginTop: 1,
  },
  subFasesContainer: {
    marginTop: 4,
  },
  subFasesSectionTitle: {
    fontSize: 13.5,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subFaseRowCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
    marginBottom: 6,
  },
  subFaseRowTitulo: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  subFaseRowFecha: {
    fontSize: 11,
    marginTop: 2,
  },
});
