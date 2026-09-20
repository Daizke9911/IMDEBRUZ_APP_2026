import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  FlatList,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import {
  NutricionApiService,
  AtletaNutricionItem,
  DashboardNutricionAtleta,
  PlanNutricionalItem,
} from "@/services/nutricion.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import CrearPlanNutricionalModal from "./CrearPlanNutricionalModal";
import FundamentosNutricionalesModal from "./FundamentosNutricionalesModal";
import NutricionSkeleton from "./skeleton/NutricionSkeleton";

const formatearFecha = (fechaRaw?: string | null): string => {
  if (!fechaRaw) return "N/A";
  const fechaLimpia = fechaRaw.split("T")[0];
  const partes = fechaLimpia.split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return fechaLimpia;
};

export default function NutricionVista() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [loadingAtletas, setLoadingAtletas] = useState(true);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [atletas, setAtletas] = useState<AtletaNutricionItem[]>([]);
  const [atletaSeleccionado, setAtletaSeleccionado] =
    useState<AtletaNutricionItem | null>(null);
  const [dashboard, setDashboard] = useState<DashboardNutricionAtleta | null>(
    null,
  );

  // Selector de Atleta
  const [modalSelectorVisible, setModalSelectorVisible] = useState(false);
  const [searchAtletaQuery, setSearchAtletaQuery] = useState("");

  // Modales informativos y de creación
  const [modalCrearVisible, setModalCrearVisible] = useState(false);
  const [modalFundamentosVisible, setModalFundamentosVisible] = useState(false);
  const [modalHistorialVisible, setModalHistorialVisible] = useState(false);
  const [modalGuiaVisible, setModalGuiaVisible] = useState(false);
  const [planesPasados, setPlanesPasados] = useState<PlanNutricionalItem[]>([]);
  const [loadingHistorial, setLoadingHistorial] = useState(false);

  // Modal Nueva Evaluación
  const [modalNuevaEvalVisible, setModalNuevaEvalVisible] = useState(false);
  const [guardandoEval, setGuardandoEval] = useState(false);
  const [pesoKg, setPesoKg] = useState("");
  const [estaturaCm, setEstaturaCm] = useState("");
  const [pliegueTricipital, setPliegueTricipital] = useState("");
  const [pliegueSubescapular, setPliegueSubescapular] = useState("");
  const [pliegueSupraespinal, setPliegueSupraespinal] = useState("");
  const [pliegueAbdominal, setPliegueAbdominal] = useState("");

  // Modal Ver Evaluación Detallada
  const [evalDetalle, setEvalDetalle] = useState<any | null>(null);
  const [modalEvalDetalleVisible, setModalEvalDetalleVisible] = useState(false);

  // Modales de Confirmación de Eliminación Personalizados
  const [deleteEvalModalVisible, setDeleteEvalModalVisible] = useState(false);
  const [evalAEliminar, setEvalAEliminar] = useState<any | null>(null);
  const [eliminandoEval, setEliminandoEval] = useState(false);

  const [deletePlanModalVisible, setDeletePlanModalVisible] = useState(false);
  const [planAEliminar, setPlanAEliminar] =
    useState<PlanNutricionalItem | null>(null);
  const [eliminandoPlan, setEliminandoPlan] = useState(false);

  useEffect(() => {
    cargarAtletas();
  }, []);

  const cargarAtletas = async (silencioso = false) => {
    try {
      if (!silencioso) setLoadingAtletas(true);
      const data = await NutricionApiService.obtenerAtletas();
      setAtletas(data);
      if (data.length > 0) {
        if (!atletaSeleccionado) {
          await seleccionarAtleta(data[0], silencioso);
        } else {
          const actual =
            data.find((a) => a.id === atletaSeleccionado.id) || data[0];
          await seleccionarAtleta(actual, silencioso);
        }
      } else {
        setAtletaSeleccionado(null);
        setDashboard(null);
      }
    } catch {
      notify.error("Error", "No se pudo cargar la nómina de atletas.");
    } finally {
      if (!silencioso) setLoadingAtletas(false);
    }
  };

  const seleccionarAtleta = async (
    atl: AtletaNutricionItem,
    silencioso = false,
  ) => {
    setAtletaSeleccionado(atl);
    setModalSelectorVisible(false);
    setSearchAtletaQuery("");
    try {
      if (!silencioso) setLoadingDashboard(true);
      const res = await NutricionApiService.obtenerDashboardAtleta(atl.id);
      setDashboard(res);
    } catch {
      notify.error(
        "Error",
        `No se pudo obtener el plan de ${atl.persona.nombre}.`,
      );
    } finally {
      if (!silencioso) setLoadingDashboard(false);
    }
  };

  // Recarga silenciosa que sincroniza nómina y el dashboard del atleta
  const recargarSilencioso = useCallback(async () => {
    await cargarAtletas(true);
  }, [atletaSeleccionado]);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  const atletasFiltrados = useMemo(() => {
    if (!searchAtletaQuery.trim()) return atletas;
    const query = searchAtletaQuery.toLowerCase();
    return atletas.filter((item) => {
      const nombre =
        `${item.persona.nombre} ${item.persona.apellido}`.toLowerCase();
      const ci = item.persona.cedula ? String(item.persona.cedula) : "";
      return nombre.includes(query) || ci.includes(query);
    });
  }, [atletas, searchAtletaQuery]);

  const abrirHistorial = async () => {
    if (!atletaSeleccionado) return;
    try {
      setModalHistorialVisible(true);
      setLoadingHistorial(true);
      const pasados = await NutricionApiService.obtenerPlanesPasados(
        atletaSeleccionado.id,
      );
      setPlanesPasados(pasados);
    } catch {
      notify.error("Error", "No se pudo recuperar el historial.");
    } finally {
      setLoadingHistorial(false);
    }
  };

  const handleDescargarReportePdf = () => {
    if (!atletaSeleccionado) {
      notify.warning(
        "Atleta no seleccionado",
        "Selecciona un atleta para emitir el reporte.",
      );
      return;
    }
    const url = NutricionApiService.obtenerUrlReportePdf(atletaSeleccionado.id);
    Linking.openURL(url).catch(() => {
      notify.error("Error", "No se pudo abrir el visor del reporte PDF.");
    });
  };

  const handleGuardarEvaluacion = async () => {
    if (!atletaSeleccionado) return;
    const p = parseFloat(pesoKg);
    const e = parseFloat(estaturaCm);
    if (!p || p < 20 || p > 250) {
      notify.warning(
        "Peso Inválido",
        "Ingresa un peso válido entre 20 y 250 kg.",
      );
      return;
    }
    if (!e || e < 100 || e > 250) {
      notify.warning(
        "Estatura Inválida",
        "Ingresa una estatura válida entre 100 y 250 cm.",
      );
      return;
    }

    try {
      setGuardandoEval(true);
      await NutricionApiService.guardarEvaluacion({
        atleta_id: atletaSeleccionado.id,
        peso_kg: p,
        estatura_cm: e,
        fecha_evaluacion: new Date().toISOString().split("T")[0],
        pliegue_tricipital: pliegueTricipital
          ? parseFloat(pliegueTricipital)
          : undefined,
        pliegue_subescapular: pliegueSubescapular
          ? parseFloat(pliegueSubescapular)
          : undefined,
        pliegue_supraespinal: pliegueSupraespinal
          ? parseFloat(pliegueSupraespinal)
          : undefined,
        pliegue_abdominal: pliegueAbdominal
          ? parseFloat(pliegueAbdominal)
          : undefined,
      });

      notify.success(
        "Evaluación Registrada",
        "Medidas físicas y pliegues guardados exitosamente.",
      );
      setModalNuevaEvalVisible(false);
      setPesoKg("");
      setEstaturaCm("");
      setPliegueTricipital("");
      setPliegueSubescapular("");
      setPliegueSupraespinal("");
      setPliegueAbdominal("");
      seleccionarAtleta(atletaSeleccionado);
    } catch (error: any) {
      notify.error(
        "Error",
        error.response?.data?.message || "No se pudo registrar la evaluación.",
      );
    } finally {
      setGuardandoEval(false);
    }
  };

  const abrirModalEliminarEvaluacion = (medida: any) => {
    setEvalAEliminar(medida);
    setDeleteEvalModalVisible(true);
  };

  const ejecutarEliminarEvaluacion = async () => {
    if (!evalAEliminar) return;
    try {
      setEliminandoEval(true);
      await NutricionApiService.eliminarEvaluacion(evalAEliminar.id);
      notify.success(
        "Evaluación Eliminada",
        "La medición física ha sido retirada del historial.",
      );
      setDeleteEvalModalVisible(false);
      setEvalAEliminar(null);
      if (atletaSeleccionado) seleccionarAtleta(atletaSeleccionado);
    } catch {
      notify.error("Error", "No se pudo eliminar el registro antropométrico.");
    } finally {
      setEliminandoEval(false);
    }
  };

  const abrirModalEliminarPlan = (planItem: PlanNutricionalItem) => {
    setPlanAEliminar(planItem);
    setDeletePlanModalVisible(true);
  };

  const ejecutarEliminarPlan = async () => {
    if (!planAEliminar) return;
    try {
      setEliminandoPlan(true);
      await NutricionApiService.eliminarPlan(planAEliminar.id);
      notify.success(
        "Plan Eliminado",
        "El plan nutricional ha sido cancelado exitosamente.",
      );
      setDeletePlanModalVisible(false);
      setPlanAEliminar(null);
      if (atletaSeleccionado) seleccionarAtleta(atletaSeleccionado);
    } catch {
      notify.error("Error", "No se pudo retirar el plan nutricional.");
    } finally {
      setEliminandoPlan(false);
    }
  };

  const getCumplimientoVisual = (estado: string) => {
    switch (estado) {
      case "excelente":
        return { color: "#16a34a", bg: isDark ? "#052e16" : "#dcfce7" };
      case "bueno":
        return { color: "#0284c7", bg: isDark ? "#082f49" : "#e0f2fe" };
      case "alerta":
        return { color: "#d97706", bg: isDark ? "#451a03" : "#fef3c7" };
      case "critico":
        return { color: "#dc2626", bg: isDark ? "#450a0a" : "#fee2e2" };
      case "en_progreso":
        return { color: "#9333ea", bg: isDark ? "#3b0764" : "#faf5ff" };
      default:
        return { color: colors.subtext, bg: colors.inputBg };
    }
  };

  const plan = dashboard?.plan_activo;
  const totalKcal = plan?.calorias_objetivo || 1;
  const pctProt = plan
    ? Math.round(((plan.proteinas_g * 4) / totalKcal) * 100)
    : 0;
  const pctGrasa = plan
    ? Math.round(((plan.grasas_g * 9) / totalKcal) * 100)
    : 0;
  const pctCarbs = plan
    ? Math.round(((plan.carbohidratos_g * 4) / totalKcal) * 100)
    : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {loadingAtletas ? (
        <NutricionSkeleton />
      ) : (
        <>
          {/* BOTONES DE ACCIÓN DE CABECERA */}
          <View style={styles.headerBar}>
            {/* REPORTE PDF */}
            <TouchableOpacity
              style={[
                styles.btnHeader,
                { backgroundColor: "#dc2626" },
                !atletaSeleccionado && { opacity: 0.5 },
              ]}
              disabled={!atletaSeleccionado}
              onPress={handleDescargarReportePdf}
              activeOpacity={0.8}
            >
              <Ionicons name="document-text" size={15} color="#ffffff" />
            </TouchableOpacity>

            {/* NUEVO PLAN */}
            <TouchableOpacity
              style={[styles.btnHeader, { backgroundColor: colors.primary }]}
              onPress={() => setModalCrearVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#ffffff" />
            </TouchableOpacity>

            {/* FUNDAMENTOS CIENTÍFICOS */}
            <TouchableOpacity
              style={[
                styles.btnHeader,
                {
                  backgroundColor: isDark ? "#082f49" : "#eff6ff",
                  borderColor: isDark ? "#0284c7" : "#bfdbfe",
                  borderWidth: 1,
                },
              ]}
              onPress={() => setModalFundamentosVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="book-outline"
                size={15}
                color={isDark ? "#38bdf8" : "#0284c7"}
              />
            </TouchableOpacity>

            {/* HISTORIAL */}
            <TouchableOpacity
              style={[
                styles.btnHeader,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={abrirHistorial}
              activeOpacity={0.8}
            >
              <Ionicons name="time-outline" size={15} color={colors.text} />
              <Text style={[styles.btnHeaderText, { color: colors.text }]}>
                Historial
              </Text>
            </TouchableOpacity>

            {/* BOTÓN GUÍA DE USO */}
            <TouchableOpacity
              style={[
                styles.btnHeader,
                styles.btnGuiaHeader,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
              onPress={() => setModalGuiaVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="help-circle-outline"
                size={16}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          {/* SELECTOR DE ATLETA */}
          <View
            style={[
              styles.selectorCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.selectorHeaderRow}>
              <Text style={[styles.selectorLabel, { color: colors.subtext }]}>
                ATLETA A GESTIONAR
              </Text>
              <TouchableOpacity
                style={styles.btnAyudaLink}
                onPress={() => setModalGuiaVisible(true)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={13}
                  color={colors.primary}
                />
                <Text
                  style={[styles.btnAyudaLinkText, { color: colors.primary }]}
                >
                  ¿Cómo funciona?
                </Text>
              </TouchableOpacity>
            </View>

            {atletas.length === 0 ? (
              <View
                style={[
                  styles.emptyRosterBanner,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="people-outline"
                  size={20}
                  color={colors.subtext}
                />
                <Text
                  style={[styles.emptyRosterText, { color: colors.subtext }]}
                >
                  No tienes atletas vinculados a tu cargo. Inscríbelos en tu
                  club o regístralos en la nómina para gestionar sus planes.
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.selectTrigger,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.8}
                onPress={() => setModalSelectorVisible(true)}
              >
                <View style={styles.selectLeftGroup}>
                  <View
                    style={[
                      styles.selectAvatar,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Ionicons name="person" size={16} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.selectAthleteName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {atletaSeleccionado
                        ? `${atletaSeleccionado.persona.nombre} ${atletaSeleccionado.persona.apellido}`
                        : "Selecciona un atleta..."}
                    </Text>
                    <Text
                      style={[
                        styles.selectAthleteSub,
                        { color: colors.subtext },
                      ]}
                    >
                      {atletaSeleccionado?.persona.cedula
                        ? `CI: ${atletaSeleccionado.persona.cedula}`
                        : "Menor sin documento"}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={colors.subtext}
                />
              </TouchableOpacity>
            )}
          </View>

          {/* CONTENIDO PRINCIPAL: DASHBOARD O SKELETON */}
          {loadingDashboard ? (
            <NutricionSkeleton soloDashboard />
          ) : (
            <View style={styles.dashboardContent}>
              {/* SECCIÓN 1: META DIARIA / PLAN ACTIVO */}
              {plan ? (
                <View
                  style={[
                    styles.planCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.planCardHeader}>
                    <View style={{ flex: 1 }}>
                      <View
                        style={[
                          styles.tagBadge,
                          { backgroundColor: colors.primarySoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagBadgeText,
                            { color: colors.primary },
                          ]}
                        >
                          PLAN ACTIVO • {plan.tipo_dieta.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={[styles.planTitle, { color: colors.text }]}>
                        {plan.titulo_plan}
                      </Text>
                      <Text
                        style={[styles.planFinTxt, { color: colors.subtext }]}
                      >
                        Vigencia: {formatearFecha(plan.fecha_inicio)} al{" "}
                        {formatearFecha(plan.fecha_fin)}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.deletePlanBtn,
                        { backgroundColor: isDark ? "#450a0a" : "#fee2e2" },
                      ]}
                      onPress={() => abrirModalEliminarPlan(plan)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={15}
                        color="#dc2626"
                      />
                    </TouchableOpacity>
                  </View>

                  {/* CALORÍAS */}
                  <View style={styles.caloriesBanner}>
                    <Text
                      style={[styles.caloriesBigNum, { color: colors.text }]}
                    >
                      {plan.calorias_objetivo.toLocaleString()}{" "}
                      <Text style={styles.caloriesUnit}>kcal/día</Text>
                    </Text>
                  </View>

                  {/* BARRAS DE PROGRESO DE MACROS */}
                  <View style={styles.macrosProgressContainer}>
                    {/* PROTEÍNAS */}
                    <View style={styles.macroProgressItem}>
                      <View style={styles.macroLabelRow}>
                        <View style={styles.macroDotTitle}>
                          <View
                            style={[
                              styles.macroMiniDot,
                              { backgroundColor: "#ef4444" },
                            ]}
                          />
                          <Text
                            style={[
                              styles.macroItemLabel,
                              { color: colors.text },
                            ]}
                          >
                            Proteínas
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.macroItemValue,
                            { color: colors.text },
                          ]}
                        >
                          {plan.proteinas_g}g{" "}
                          <Text
                            style={{
                              color: colors.subtext,
                              fontWeight: "normal",
                            }}
                          >
                            ({pctProt}%)
                          </Text>
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.progressBarTrack,
                          { backgroundColor: colors.inputBg },
                        ]}
                      >
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.min(pctProt, 100)}%`,
                              backgroundColor: "#ef4444",
                            },
                          ]}
                        />
                      </View>
                    </View>

                    {/* CARBOHIDRATOS */}
                    <View style={styles.macroProgressItem}>
                      <View style={styles.macroLabelRow}>
                        <View style={styles.macroDotTitle}>
                          <View
                            style={[
                              styles.macroMiniDot,
                              { backgroundColor: "#f59e0b" },
                            ]}
                          />
                          <Text
                            style={[
                              styles.macroItemLabel,
                              { color: colors.text },
                            ]}
                          >
                            Carbohidratos
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.macroItemValue,
                            { color: colors.text },
                          ]}
                        >
                          {plan.carbohidratos_g}g{" "}
                          <Text
                            style={{
                              color: colors.subtext,
                              fontWeight: "normal",
                            }}
                          >
                            ({pctCarbs}%)
                          </Text>
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.progressBarTrack,
                          { backgroundColor: colors.inputBg },
                        ]}
                      >
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.min(pctCarbs, 100)}%`,
                              backgroundColor: "#f59e0b",
                            },
                          ]}
                        />
                      </View>
                    </View>

                    {/* GRASAS */}
                    <View style={styles.macroProgressItem}>
                      <View style={styles.macroLabelRow}>
                        <View style={styles.macroDotTitle}>
                          <View
                            style={[
                              styles.macroMiniDot,
                              { backgroundColor: "#3b82f6" },
                            ]}
                          />
                          <Text
                            style={[
                              styles.macroItemLabel,
                              { color: colors.text },
                            ]}
                          >
                            Grasas
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.macroItemValue,
                            { color: colors.text },
                          ]}
                        >
                          {plan.grasas_g}g{" "}
                          <Text
                            style={{
                              color: colors.subtext,
                              fontWeight: "normal",
                            }}
                          >
                            ({pctGrasa}%)
                          </Text>
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.progressBarTrack,
                          { backgroundColor: colors.inputBg },
                        ]}
                      >
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.min(pctGrasa, 100)}%`,
                              backgroundColor: "#3b82f6",
                            },
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              ) : (
                <View
                  style={[
                    styles.emptyCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="restaurant-outline"
                    size={38}
                    color={colors.subtext}
                  />
                  <Text style={[styles.emptyTitle, { color: colors.text }]}>
                    Sin Plan Activo
                  </Text>
                  <Text style={[styles.emptySub, { color: colors.subtext }]}>
                    {atletaSeleccionado?.persona.nombre} no tiene un plan
                    calórico en curso. Presiona "Nuevo Plan" para asignarlo.
                  </Text>
                </View>
              )}

              {/* SECCIÓN 2: EVOLUCIÓN FÍSICA / ANTROPOMETRÍA */}
              <View
                style={[
                  styles.sectionCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.sectionCardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.sectionCardTitle, { color: colors.text }]}
                    >
                      Evolución Física
                    </Text>
                    <Text
                      style={[
                        styles.sectionCardSubtitle,
                        { color: colors.subtext },
                      ]}
                    >
                      Historial de medidas y pliegues
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.btnNuevaEval,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={() => setModalNuevaEvalVisible(true)}
                  >
                    <Ionicons name="add" size={15} color="#ffffff" />
                    <Text style={styles.btnNuevaEvalText}>Medición</Text>
                  </TouchableOpacity>
                </View>

                {/* TABLA / LISTA DE MEDIDAS */}
                {!dashboard?.historial_medidas ||
                dashboard.historial_medidas.length === 0 ? (
                  <View style={styles.emptyMedidasBox}>
                    <Ionicons
                      name="fitness-outline"
                      size={28}
                      color={colors.subtext}
                    />
                    <Text
                      style={[
                        styles.emptyMedidasTxt,
                        { color: colors.subtext },
                      ]}
                    >
                      Sin evaluaciones físicas registradas
                    </Text>
                  </View>
                ) : (
                  <View style={styles.evaluacionesList}>
                    {dashboard.historial_medidas.map((medida, idx) => (
                      <View
                        key={medida.id}
                        style={[
                          styles.evalRow,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[styles.evalFecha, { color: colors.text }]}
                          >
                            {formatearFecha(medida.fecha_evaluacion)}{" "}
                            {idx === 0 && (
                              <Text
                                style={{
                                  color: colors.primary,
                                  fontWeight: "bold",
                                }}
                              >
                                • Última
                              </Text>
                            )}
                          </Text>
                          <Text
                            style={[
                              styles.evalValues,
                              { color: colors.subtext },
                            ]}
                          >
                            Peso:{" "}
                            <Text
                              style={{
                                color: colors.text,
                                fontWeight: "bold",
                              }}
                            >
                              {medida.peso_kg} kg
                            </Text>{" "}
                            | Estatura:{" "}
                            <Text
                              style={{
                                color: colors.text,
                                fontWeight: "bold",
                              }}
                            >
                              {medida.estatura_cm} cm
                            </Text>
                          </Text>
                        </View>

                        {medida.porcentaje_grasa ? (
                          <View
                            style={[
                              styles.grasaBadge,
                              {
                                backgroundColor: isDark ? "#064e3b" : "#dcfce7",
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.grasaBadgeTxt,
                                { color: "#16a34a" },
                              ]}
                            >
                              {medida.porcentaje_grasa}%
                            </Text>
                          </View>
                        ) : null}

                        {/* BOTONES VER DETALLE Y ELIMINAR */}
                        <View style={styles.evalActions}>
                          <TouchableOpacity
                            style={[
                              styles.iconBtnAction,
                              { backgroundColor: colors.card },
                            ]}
                            onPress={() => {
                              setEvalDetalle(medida);
                              setModalEvalDetalleVisible(true);
                            }}
                          >
                            <Ionicons
                              name="eye-outline"
                              size={15}
                              color={colors.primary}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[
                              styles.iconBtnAction,
                              {
                                backgroundColor: isDark ? "#450a0a" : "#fee2e2",
                              },
                            ]}
                            onPress={() => abrirModalEliminarEvaluacion(medida)}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={15}
                              color="#dc2626"
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* SECCIÓN 3: MONITOREO DE ADHERENCIA (ÚLTIMOS 7 DÍAS) */}
              <View
                style={[
                  styles.sectionCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={{ marginBottom: 10 }}>
                  <Text
                    style={[styles.sectionCardTitle, { color: colors.text }]}
                  >
                    Monitoreo de Adherencia (7 días)
                  </Text>
                  <Text
                    style={[
                      styles.sectionCardSubtitle,
                      { color: colors.subtext },
                    ]}
                  >
                    Calorías consumidas vs meta diaria
                  </Text>
                </View>

                <View style={styles.diasRow}>
                  {(dashboard?.cumplimiento_semanal || []).map(
                    (diaItem, idx) => {
                      const visual = getCumplimientoVisual(diaItem.estado);
                      return (
                        <View key={idx} style={styles.diaCol}>
                          <Text
                            style={[styles.diaLbl, { color: colors.subtext }]}
                          >
                            {diaItem.dia}
                          </Text>
                          <View
                            style={[
                              styles.diaPill,
                              { backgroundColor: visual.bg },
                            ]}
                          >
                            <Text
                              style={[
                                styles.diaPercent,
                                { color: visual.color },
                              ]}
                            >
                              {diaItem.estado === "sin_plan"
                                ? "--"
                                : `${diaItem.porcentaje}%`}
                            </Text>
                          </View>
                          <Text
                            style={[styles.diaFecha, { color: colors.subtext }]}
                          >
                            {diaItem.fecha}
                          </Text>
                        </View>
                      );
                    },
                  )}
                </View>
              </View>

              {/* SECCIÓN 4: PERIODIZACIÓN (PLANES EN COLA) */}
              {dashboard?.planes_en_cola &&
                dashboard.planes_en_cola.length > 0 && (
                  <View
                    style={[
                      styles.sectionCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.sectionCardTitle,
                        { color: colors.text, marginBottom: 8 },
                      ]}
                    >
                      Próximos en Cola ({dashboard.planes_en_cola.length})
                    </Text>
                    {dashboard.planes_en_cola.map((p) => (
                      <View
                        key={p.id}
                        style={[
                          styles.colaItem,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[styles.colaTitle, { color: colors.text }]}
                          >
                            {p.titulo_plan}
                          </Text>
                          <Text
                            style={[styles.colaMeta, { color: colors.subtext }]}
                          >
                            Inicia: {formatearFecha(p.fecha_inicio)} •{" "}
                            {p.calorias_objetivo} Kcal ({p.tipo_dieta})
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => abrirModalEliminarPlan(p)}
                          style={styles.deletePlanBtn}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={15}
                            color="#dc2626"
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
            </View>
          )}
        </>
      )}

      {/* ================= MODALES ================= */}

      {/* 1. SELECTOR DE ATLETA CON BUSCADOR */}
      <Modal
        visible={modalSelectorVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalSelectorVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.selectorModalContent,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.handleBar} />
            <View
              style={[styles.modalHeader, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Seleccionar Atleta
              </Text>
              <TouchableOpacity onPress={() => setModalSelectorVisible(false)}>
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="search-outline"
                size={17}
                color={colors.subtext}
              />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Buscar por nombre o cédula..."
                placeholderTextColor={colors.subtext}
                value={searchAtletaQuery}
                onChangeText={setSearchAtletaQuery}
                autoCorrect={false}
              />
            </View>

            <FlatList
              data={atletasFiltrados}
              keyExtractor={(item) => String(item.id)}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const activo = atletaSeleccionado?.id === item.id;
                return (
                  <TouchableOpacity
                    style={[
                      styles.atletaRowItem,
                      {
                        backgroundColor: activo
                          ? colors.primarySoft
                          : colors.inputBg,
                        borderColor: activo ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => seleccionarAtleta(item)}
                  >
                    <Ionicons name="person" size={15} color={colors.primary} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.rowName, { color: colors.text }]}>
                        {item.persona.nombre} {item.persona.apellido}
                      </Text>
                      <Text
                        style={[styles.rowCedula, { color: colors.subtext }]}
                      >
                        {item.persona.cedula
                          ? `CI: ${item.persona.cedula}`
                          : "Sin CI"}
                      </Text>
                    </View>
                    {activo && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* 2. CREAR PLAN */}
      <CrearPlanNutricionalModal
        visible={modalCrearVisible}
        atleta={atletaSeleccionado}
        onClose={() => setModalCrearVisible(false)}
        onSuccess={() => {
          if (atletaSeleccionado) seleccionarAtleta(atletaSeleccionado);
        }}
      />

      {/* 3. AVAL CIENTÍFICO Y METODOLÓGICO */}
      <FundamentosNutricionalesModal
        visible={modalFundamentosVisible}
        onClose={() => setModalFundamentosVisible(false)}
      />

      {/* 4. HISTORIAL DE PLANES PASADOS */}
      <Modal
        visible={modalHistorialVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setModalHistorialVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.historialBox,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.modalHeader, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Historial de Planes Pasados
              </Text>
              <TouchableOpacity onPress={() => setModalHistorialVisible(false)}>
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            {loadingHistorial ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={{ marginVertical: 30 }}
              />
            ) : planesPasados.length === 0 ? (
              <Text
                style={[
                  styles.emptySub,
                  { color: colors.subtext, marginVertical: 25 },
                ]}
              >
                No hay planes previos finalizados.
              </Text>
            ) : (
              <ScrollView style={{ maxHeight: 360 }}>
                {planesPasados.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.historialItem,
                      { borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[styles.historialTitle, { color: colors.text }]}
                    >
                      {item.titulo_plan}
                    </Text>
                    <Text
                      style={[styles.historialMeta, { color: colors.subtext }]}
                    >
                      {item.tipo_dieta} • {item.calorias_objetivo} Kcal
                    </Text>
                    <Text
                      style={[
                        styles.historialFechas,
                        { color: colors.subtext },
                      ]}
                    >
                      {formatearFecha(item.fecha_inicio)} al{" "}
                      {formatearFecha(item.fecha_fin)}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* 5. NUEVA EVALUACIÓN FÍSICA */}
      <Modal
        visible={modalNuevaEvalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalNuevaEvalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.selectorModalContent,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                maxHeight: "90%",
              },
            ]}
          >
            <View style={styles.handleBar} />
            <View
              style={[styles.modalHeader, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Registro Antropométrico
              </Text>
              <TouchableOpacity onPress={() => setModalNuevaEvalVisible(false)}>
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 12, gap: 10 }}
            >
              <View style={styles.rowTwoInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLbl, { color: colors.text }]}>
                    Peso (kg) *
                  </Text>
                  <TextInput
                    style={[
                      styles.inputBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    placeholder="75.5"
                    placeholderTextColor={colors.subtext}
                    value={pesoKg}
                    onChangeText={setPesoKg}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLbl, { color: colors.text }]}>
                    Estatura (cm) *
                  </Text>
                  <TextInput
                    style={[
                      styles.inputBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    placeholder="178"
                    placeholderTextColor={colors.subtext}
                    value={estaturaCm}
                    onChangeText={setEstaturaCm}
                  />
                </View>
              </View>

              <Text
                style={[
                  styles.sectionSubtitle,
                  { color: colors.subtext, marginTop: 6 },
                ]}
              >
                PLIEGUES CUTÁNEOS (OPCIONAL - FÓRMULA YUHASZ)
              </Text>

              <View style={styles.rowTwoInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLbl, { color: colors.text }]}>
                    Tricipital (mm)
                  </Text>
                  <TextInput
                    style={[
                      styles.inputBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    value={pliegueTricipital}
                    onChangeText={setPliegueTricipital}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLbl, { color: colors.text }]}>
                    Subescapular (mm)
                  </Text>
                  <TextInput
                    style={[
                      styles.inputBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    value={pliegueSubescapular}
                    onChangeText={setPliegueSubescapular}
                  />
                </View>
              </View>

              <View style={styles.rowTwoInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLbl, { color: colors.text }]}>
                    Supraespinal (mm)
                  </Text>
                  <TextInput
                    style={[
                      styles.inputBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    value={pliegueSupraespinal}
                    onChangeText={setPliegueSupraespinal}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLbl, { color: colors.text }]}>
                    Abdominal (mm)
                  </Text>
                  <TextInput
                    style={[
                      styles.inputBox,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    value={pliegueAbdominal}
                    onChangeText={setPliegueAbdominal}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.btnSubmit, { backgroundColor: colors.primary }]}
                onPress={handleGuardarEvaluacion}
                disabled={guardandoEval}
              >
                {guardandoEval ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.btnSubmitTxt}>Guardar Medición</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 6. VER EVALUACIÓN DETALLADA */}
      <Modal
        visible={modalEvalDetalleVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setModalEvalDetalleVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.historialBox,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.modalHeader, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Detalle Antropométrico
              </Text>
              <TouchableOpacity
                onPress={() => setModalEvalDetalleVisible(false)}
              >
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            {evalDetalle && (
              <View style={{ paddingVertical: 14, gap: 10 }}>
                <Text style={{ fontSize: 12, color: colors.subtext }}>
                  Medición efectuada el{" "}
                  {formatearFecha(evalDetalle.fecha_evaluacion)}
                </Text>

                <View style={styles.rowTwoInputs}>
                  <View
                    style={[
                      styles.boxMiniKpi,
                      { backgroundColor: colors.inputBg },
                    ]}
                  >
                    <Text
                      style={[styles.boxMiniKpiVal, { color: colors.text }]}
                    >
                      {evalDetalle.peso_kg} kg
                    </Text>
                    <Text style={{ fontSize: 11, color: colors.subtext }}>
                      Peso Total
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.boxMiniKpi,
                      { backgroundColor: colors.inputBg },
                    ]}
                  >
                    <Text
                      style={[styles.boxMiniKpiVal, { color: colors.text }]}
                    >
                      {evalDetalle.estatura_cm} cm
                    </Text>
                    <Text style={{ fontSize: 11, color: colors.subtext }}>
                      Estatura
                    </Text>
                  </View>
                </View>

                {evalDetalle.porcentaje_grasa && (
                  <View
                    style={[
                      styles.grasaBanner,
                      {
                        backgroundColor: isDark ? "#064e3b" : "#dcfce7",
                      },
                    ]}
                  >
                    <Text style={{ color: "#16a34a", fontWeight: "bold" }}>
                      Grasa Corporal (Yuhasz): {evalDetalle.porcentaje_grasa}%
                    </Text>
                  </View>
                )}

                <Text
                  style={[
                    styles.sectionSubtitle,
                    { color: colors.subtext, marginTop: 4 },
                  ]}
                >
                  PLIEGUES REGISTRADOS (MM)
                </Text>
                <View
                  style={[
                    styles.plieguesGrid,
                    { backgroundColor: colors.inputBg },
                  ]}
                >
                  <Text style={[styles.pliegueTxt, { color: colors.text }]}>
                    Tricipital: {evalDetalle.pliegue_tricipital ?? "--"}
                  </Text>
                  <Text style={[styles.pliegueTxt, { color: colors.text }]}>
                    Subescapular: {evalDetalle.pliegue_subescapular ?? "--"}
                  </Text>
                  <Text style={[styles.pliegueTxt, { color: colors.text }]}>
                    Supraespinal: {evalDetalle.pliegue_supraespinal ?? "--"}
                  </Text>
                  <Text style={[styles.pliegueTxt, { color: colors.text }]}>
                    Abdominal: {evalDetalle.pliegue_abdominal ?? "--"}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* 7. MODAL DE GUÍA Y AYUDA DE LA VISTA */}
      <Modal
        visible={modalGuiaVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setModalGuiaVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.guiaModalCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.modalHeader, { borderBottomColor: colors.border }]}
            >
              <View style={styles.guiaHeaderGroup}>
                <View
                  style={[
                    styles.guiaIconCircle,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons name="book" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>
                    Guía del Módulo Nutricional
                  </Text>
                  <Text
                    style={[styles.guiaSubtitle, { color: colors.subtext }]}
                  >
                    Aprende cómo gestionar los planes y medidas
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setModalGuiaVisible(false)}
                style={[
                  styles.closeIconBtn,
                  { backgroundColor: colors.inputBg },
                ]}
              >
                <Ionicons name="close" size={18} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.guiaBody}
              contentContainerStyle={styles.guiaBodyContent}
              showsVerticalScrollIndicator={false}
            >
              <View
                style={[
                  styles.guiaStepItem,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepNumberBadge,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>
                    Selecciona al Atleta
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    Pulsa sobre la tarjeta de selección para buscar al atleta
                    por nombre o cédula. Toda la pantalla cambiará
                    inmediatamente para reflejar su expediente físico y
                    calórico.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.guiaStepItem,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepNumberBadge,
                    { backgroundColor: "#16a34a" },
                  ]}
                >
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>
                    Crea y Periodiza Dietas
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    Presiona el botón{" "}
                    <Ionicons name="add" size={13} color={colors.text} /> en la
                    barra superior para crear un plan. Puedes establecer el
                    enfoque dietético, la meta calórica y el rango de fechas. Si
                    el plan inicia en el futuro, quedará en cola para su
                    activación automática.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.guiaStepItem,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepNumberBadge,
                    { backgroundColor: "#ca8a04" },
                  ]}
                >
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>
                    Registra Evaluaciones Físicas
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    En la sección de Evolución Física, pulsa "Medición" para
                    registrar el peso y estatura. Al ingresar los 4 pliegues
                    cutáneos (Tricipital, Subescapular, Supraespinal y
                    Abdominal), el sistema calculará automáticamente el
                    porcentaje de grasa con la fórmula Yuhasz.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.guiaStepItem,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepNumberBadge,
                    { backgroundColor: "#9333ea" },
                  ]}
                >
                  <Text style={styles.stepNumberText}>4</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>
                    Supervisa la Adherencia
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    El semáforo semanal de 7 días compara las calorías
                    consumidas por el atleta en su app contra la meta diaria
                    asignada. Los colores reflejan si el atleta se encuentra en
                    rango óptimo, en déficit o en exceso.
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.guiaStepItem,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepNumberBadge,
                    { backgroundColor: "#dc2626" },
                  ]}
                >
                  <Text style={styles.stepNumberText}>5</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>
                    Exporta Reportes en PDF
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    Pulsa el botón rojo con el ícono de documento en la barra
                    superior para generar y descargar instantáneamente el
                    informe antropométrico y nutricional del atleta.
                  </Text>
                </View>
              </View>
            </ScrollView>

            <View
              style={[styles.modalFooter, { borderTopColor: colors.border }]}
            >
              <TouchableOpacity
                style={[
                  styles.btnEntendido,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => setModalGuiaVisible(false)}
                activeOpacity={0.85}
              >
                <Ionicons name="checkmark-circle" size={17} color="#ffffff" />
                <Text style={styles.btnEntendidoText}>Entendido</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 8. MODAL CONFIRMACIÓN ELIMINACIÓN DE EVALUACIÓN FÍSICA */}
      <Modal
        visible={deleteEvalModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          !eliminandoEval && setDeleteEvalModalVisible(false)
        }
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.confirmDialog,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.warningIconCircle,
                { backgroundColor: isDark ? "#450a0a" : "#fee2e2" },
              ]}
            >
              <Ionicons name="trash" size={26} color="#dc2626" />
            </View>

            <Text style={[styles.confirmTitle, { color: colors.text }]}>
              ¿Eliminar Medición Física?
            </Text>

            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              ¿Deseas retirar la evaluación de{" "}
              <Text style={{ fontWeight: "bold", color: colors.text }}>
                {evalAEliminar?.peso_kg} kg y {evalAEliminar?.estatura_cm} cm
              </Text>{" "}
              registrada el{" "}
              <Text style={{ fontWeight: "bold", color: colors.text }}>
                {formatearFecha(evalAEliminar?.fecha_evaluacion)}
              </Text>
              ? Esta acción recalculará el historial físico del atleta.
            </Text>

            <View style={styles.confirmButtonsRow}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setDeleteEvalModalVisible(false)}
                disabled={eliminandoEval}
              >
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={ejecutarEliminarEvaluacion}
                disabled={eliminandoEval}
              >
                {eliminandoEval ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={15} color="#ffffff" />
                    <Text style={styles.deleteBtnText}>Sí, Eliminar</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 9. MODAL CONFIRMACIÓN ELIMINACIÓN DE PLAN NUTRICIONAL */}
      <Modal
        visible={deletePlanModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          !eliminandoPlan && setDeletePlanModalVisible(false)
        }
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.confirmDialog,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.warningIconCircle,
                { backgroundColor: isDark ? "#450a0a" : "#fee2e2" },
              ]}
            >
              <Ionicons name="restaurant" size={26} color="#dc2626" />
            </View>

            <Text style={[styles.confirmTitle, { color: colors.text }]}>
              ¿Eliminar Plan Nutricional?
            </Text>

            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              ¿Deseas retirar el plan{" "}
              <Text style={{ fontWeight: "bold", color: colors.text }}>
                "{planAEliminar?.titulo_plan}"
              </Text>{" "}
              ({planAEliminar?.calorias_objetivo} Kcal)? Los registros de
              comidas ya completados por el atleta no se borrarán.
            </Text>

            <View style={styles.confirmButtonsRow}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setDeletePlanModalVisible(false)}
                disabled={eliminandoPlan}
              >
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={ejecutarEliminarPlan}
                disabled={eliminandoPlan}
              >
                {eliminandoPlan ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={15} color="#ffffff" />
                    <Text style={styles.deleteBtnText}>Sí, Retirar</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  scrollContent: { paddingBottom: 35 },

  /* BOTONES DE CABECERA */
  headerBar: { flexDirection: "row", gap: 6, marginBottom: 10 },
  btnHeader: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 38,
    borderRadius: 10,
    gap: 5,
  },
  btnGuiaHeader: {
    flex: 0.8,
  },
  btnHeaderText: { color: "#ffffff", fontSize: 11.5, fontWeight: "bold" },

  /* SELECTOR ATLETA */
  selectorCard: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  selectorHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  selectorLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  btnAyudaLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  btnAyudaLinkText: {
    fontSize: 11,
    fontWeight: "700",
  },
  selectTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  selectLeftGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  selectAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  selectAthleteName: { fontSize: 13, fontWeight: "bold" },
  selectAthleteSub: { fontSize: 10.5, marginTop: 1 },

  dashboardContent: { gap: 12 },

  /* PLAN CARD */
  planCard: { padding: 14, borderRadius: 16, borderWidth: 1, gap: 10 },
  planCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  tagBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 5,
    alignSelf: "flex-start",
    marginBottom: 3,
  },
  tagBadgeText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },
  planTitle: { fontSize: 15, fontWeight: "bold" },
  planFinTxt: { fontSize: 11, marginTop: 2 },
  deletePlanBtn: { padding: 6, borderRadius: 6 },
  caloriesBanner: { marginVertical: 2 },
  caloriesBigNum: { fontSize: 24, fontWeight: "900" },
  caloriesUnit: { fontSize: 13, fontWeight: "normal" },

  /* BARRAS DE PROGRESO DE MACROS */
  macrosProgressContainer: { gap: 8, marginTop: 4 },
  macroProgressItem: { gap: 3 },
  macroLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  macroDotTitle: { flexDirection: "row", alignItems: "center", gap: 5 },
  macroMiniDot: { width: 6, height: 6, borderRadius: 3 },
  macroItemLabel: { fontSize: 11.5, fontWeight: "700" },
  macroItemValue: { fontSize: 11.5, fontWeight: "bold" },
  progressBarTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBarFill: { height: "100%", borderRadius: 3 },

  emptyCard: {
    padding: 26,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: { fontSize: 14, fontWeight: "bold" },
  emptySub: { fontSize: 11.5, textAlign: "center", lineHeight: 16 },

  /* SECCIÓN COMÚN */
  sectionCard: { padding: 14, borderRadius: 16, borderWidth: 1, gap: 8 },
  sectionCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sectionCardTitle: { fontSize: 13.5, fontWeight: "bold" },
  sectionCardSubtitle: { fontSize: 10.5, marginTop: 1 },
  btnNuevaEval: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 3,
  },
  btnNuevaEvalText: { color: "#ffffff", fontSize: 11, fontWeight: "bold" },

  /* MEDIDAS / EVALUACIONES */
  emptyMedidasBox: { paddingVertical: 18, alignItems: "center", gap: 4 },
  emptyMedidasTxt: { fontSize: 11.5 },
  evaluacionesList: { gap: 6 },
  evalRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  evalFecha: { fontSize: 12, fontWeight: "bold" },
  evalValues: { fontSize: 11, marginTop: 2 },
  grasaBadge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  grasaBadgeTxt: { fontSize: 10.5, fontWeight: "bold" },
  evalActions: { flexDirection: "row", gap: 5 },
  iconBtnAction: { padding: 6, borderRadius: 6 },

  /* DÍAS CUMPLIMIENTO */
  diasRow: { flexDirection: "row", justifyContent: "space-between" },
  diaCol: { alignItems: "center", gap: 3 },
  diaLbl: { fontSize: 9.5, fontWeight: "700" },
  diaPill: {
    width: 38,
    height: 28,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  diaPercent: { fontSize: 10, fontWeight: "bold" },
  diaFecha: { fontSize: 9 },

  /* PERIODIZACIÓN / COLA */
  colaItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  colaTitle: { fontSize: 12.5, fontWeight: "bold" },
  colaMeta: { fontSize: 10.5, marginTop: 1 },

  /* MODALES Y OVERLAYS */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  selectorModalContent: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    maxHeight: "80%",
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#94a3b8",
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 14.5, fontWeight: "bold" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    gap: 6,
    marginVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 12.5 },
  atletaRowItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 6,
    gap: 8,
  },
  rowName: { fontSize: 12.5, fontWeight: "bold" },
  rowCedula: { fontSize: 10.5, marginTop: 1 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  historialBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    width: "100%",
    maxWidth: 440,
  },
  historialItem: { paddingVertical: 8, borderBottomWidth: 1, gap: 2 },
  historialTitle: { fontSize: 12.5, fontWeight: "bold" },
  historialMeta: { fontSize: 11 },
  historialFechas: { fontSize: 10 },

  /* FORMULARIO EVALUACIÓN */
  rowTwoInputs: { flexDirection: "row", gap: 8 },
  inputLbl: { fontSize: 11.5, fontWeight: "700", marginBottom: 3 },
  inputBox: {
    height: 40,
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 12.5,
  },
  sectionSubtitle: { fontSize: 9.5, fontWeight: "800", letterSpacing: 0.5 },
  btnSubmit: {
    height: 44,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  btnSubmitTxt: { color: "#ffffff", fontSize: 13, fontWeight: "bold" },

  /* DETALLE EVALUACIÓN */
  boxMiniKpi: { flex: 1, padding: 10, borderRadius: 10, alignItems: "center" },
  boxMiniKpiVal: { fontSize: 16, fontWeight: "bold" },
  grasaBanner: { padding: 8, borderRadius: 8, alignItems: "center" },
  plieguesGrid: { padding: 10, borderRadius: 10, gap: 4 },
  pliegueTxt: { fontSize: 11.5, fontWeight: "600" },
  emptyRosterBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  emptyRosterText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 16,
  },

  /* MODAL DE GUÍA / AYUDA */
  guiaModalCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    maxHeight: "85%",
    width: "100%",
    maxWidth: 480,
  },
  guiaHeaderGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  guiaIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  guiaSubtitle: {
    fontSize: 11.5,
    marginTop: 1,
  },
  closeIconBtn: {
    padding: 6,
    borderRadius: 8,
  },
  guiaBody: {
    marginTop: 8,
  },
  guiaBodyContent: {
    paddingVertical: 10,
    gap: 10,
  },
  guiaStepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  stepNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  stepNumberText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  modalFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    alignItems: "center",
  },
  btnEntendido: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 10,
    width: "100%",
  },
  btnEntendidoText: {
    color: "#ffffff",
    fontSize: 13.5,
    fontWeight: "bold",
  },

  /* MODALES DE CONFIRMACIÓN DE ELIMINACIÓN */
  confirmDialog: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
  },
  warningIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  confirmTitle: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  confirmMessage: {
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 20,
  },
  confirmButtonsRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#dc2626",
    paddingVertical: 11,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  deleteBtnText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
  },
});
