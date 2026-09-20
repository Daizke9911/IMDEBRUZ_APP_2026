import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import {
  AtletaNutricionApiService,
  AtletaNutricionDashboardData,
  ConsumoItem,
} from "@/services/atletaNutricion.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import RegistrarConsumoModal from "./RegistrarConsumoModal";
import AtletaNutricionSkeleton from "./skeleton/AtletaNutricionSkeleton";

const formatearFecha = (fechaRaw?: string | null): string => {
  if (!fechaRaw) return "N/A";
  const fechaLimpia = fechaRaw.split("T")[0];
  const partes = fechaLimpia.split("-");
  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : fechaLimpia;
};

export default function AtletaNutricionVista() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AtletaNutricionDashboardData | null>(null);
  const [modalConsumoVisible, setModalConsumoVisible] = useState(false);
  const [modalGuiaVisible, setModalGuiaVisible] = useState(false);
  const [verHistorial, setVerHistorial] = useState(false);

  // Modal confirmación eliminar consumo personalizado
  const [deleteConsumoModalVisible, setDeleteConsumoModalVisible] =
    useState(false);
  const [consumoAEliminar, setConsumoAEliminar] = useState<ConsumoItem | null>(
    null,
  );
  const [eliminandoConsumo, setEliminandoConsumo] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const res = await AtletaNutricionApiService.obtenerMiPlan();
      setData(res);
    } catch {
      notify.error("Error", "No se pudo cargar tu plan nutricional.");
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  // Recarga silenciosa para Pull-to-Refresh sin desmontar la pantalla
  const recargarSilencioso = useCallback(async () => {
    await cargarDatos(true);
  }, []);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  const abrirModalEliminarConsumo = (consumo: ConsumoItem) => {
    setConsumoAEliminar(consumo);
    setDeleteConsumoModalVisible(true);
  };

  const ejecutarEliminarConsumo = async () => {
    if (!consumoAEliminar) return;
    try {
      setEliminandoConsumo(true);
      await AtletaNutricionApiService.eliminarConsumo(consumoAEliminar.id);
      notify.success("Consumo Retirado", "El registro calórico fue eliminado.");
      setDeleteConsumoModalVisible(false);
      setConsumoAEliminar(null);
      cargarDatos(true);
    } catch {
      notify.error("Error", "No se pudo anular el registro de consumo.");
    } finally {
      setEliminandoConsumo(false);
    }
  };

  const plan = data?.plan_activo;
  const pct = data?.porcentaje_hoy || 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {loading ? (
        <AtletaNutricionSkeleton />
      ) : (
        <>
          {/* 1. SECCIÓN PRINCIPAL: PROGRESO CALÓRICO DE HOY */}
          <View
            style={[
              styles.todayCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.todayHeader}>
              <View style={{ flex: 1 }}>
                <View style={styles.titleWithSync}>
                  <Text style={[styles.todayTitle, { color: colors.text }]}>
                    Calorías de Hoy
                  </Text>
                  <TouchableOpacity
                    onPress={() => cargarDatos()}
                    style={[
                      styles.syncBtn,
                      { backgroundColor: colors.inputBg },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="refresh" size={13} color={colors.subtext} />
                  </TouchableOpacity>
                  {/* BOTÓN DE GUÍA */}
                  <TouchableOpacity
                    onPress={() => setModalGuiaVisible(true)}
                    style={[
                      styles.helpBtn,
                      { backgroundColor: colors.primarySoft },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="information"
                      size={13}
                      color={colors.primary}
                    />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.todaySub, { color: colors.subtext }]}>
                  {plan
                    ? `Meta Diaria: ${data?.meta_kcal} kcal`
                    : "Sin meta asignada por tu entrenador"}
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.btnRegistrar,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => setModalConsumoVisible(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={16} color="#ffffff" />
                <Text style={styles.btnRegistrarTxt}>Registrar</Text>
              </TouchableOpacity>
            </View>

            {/* MEDIDOR DE CALORÍAS */}
            <View
              style={[
                styles.gaugeContainer,
                { backgroundColor: colors.inputBg },
              ]}
            >
              <View style={styles.gaugeItem}>
                <Text style={[styles.gaugeNum, { color: colors.primary }]}>
                  {data?.kcal_consumidas_hoy || 0}
                </Text>
                <Text style={[styles.gaugeLbl, { color: colors.subtext }]}>
                  Consumidas
                </Text>
              </View>

              <View
                style={[
                  styles.gaugeDivider,
                  { backgroundColor: colors.border },
                ]}
              />

              <View style={styles.gaugeItem}>
                <Text style={[styles.gaugeNum, { color: colors.text }]}>
                  {data?.kcal_restantes_hoy || 0}
                </Text>
                <Text style={[styles.gaugeLbl, { color: colors.subtext }]}>
                  Restantes
                </Text>
              </View>

              <View
                style={[
                  styles.gaugeDivider,
                  { backgroundColor: colors.border },
                ]}
              />

              <View style={styles.gaugeItem}>
                <Text
                  style={[
                    styles.gaugeNum,
                    {
                      color: pct >= 90 && pct <= 110 ? "#16a34a" : "#ea580c",
                    },
                  ]}
                >
                  {pct}%
                </Text>
                <Text style={[styles.gaugeLbl, { color: colors.subtext }]}>
                  Completado
                </Text>
              </View>
            </View>

            {/* BARRA DE PROGRESO */}
            <View
              style={[styles.barTrack, { backgroundColor: colors.inputBg }]}
            >
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.min(pct, 100)}%`,
                    backgroundColor: pct > 105 ? "#ea580c" : colors.primary,
                  },
                ]}
              />
            </View>

            {/* BITÁCORA DE CONSUMOS DE HOY */}
            <View style={styles.consumosBox}>
              <Text style={[styles.consumosTitle, { color: colors.subtext }]}>
                COMIDAS REGISTRADAS HOY
              </Text>
              {!data?.consumos_hoy || data.consumos_hoy.length === 0 ? (
                <Text style={[styles.emptyConsumos, { color: colors.subtext }]}>
                  Aún no has registrado alimentos el día de hoy.
                </Text>
              ) : (
                data.consumos_hoy.map((c) => (
                  <View
                    key={c.id}
                    style={[styles.consumoRow, { borderColor: colors.border }]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.consumoTipo, { color: colors.text }]}
                      >
                        {c.tipo_comida}
                      </Text>
                      <Text
                        style={[styles.consumoHora, { color: colors.subtext }]}
                      >
                        Estimado: {c.proteinas_totales}g P •{" "}
                        {c.carbohidratos_totales}g C • {c.grasas_totales}g G
                      </Text>
                    </View>
                    <Text
                      style={[styles.consumoKcal, { color: colors.primary }]}
                    >
                      +{c.kcal_totales} kcal
                    </Text>
                    <TouchableOpacity
                      onPress={() => abrirModalEliminarConsumo(c)}
                      style={styles.btnDeleteConsumo}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={14}
                        color="#dc2626"
                      />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          </View>

          {/* AVISO INSTITUCIONAL: ROL EXCLUSIVO DEL ENTRENADOR */}
          <TouchableOpacity
            style={[
              styles.coachRoleNotice,
              {
                backgroundColor: isDark ? "#172554" : "#eff6ff",
                borderColor: isDark ? "#1e3a8a" : "#bfdbfe",
              },
            ]}
            onPress={() => setModalGuiaVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="shield-checkmark" size={18} color="#2563eb" />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.coachRoleTitle,
                  { color: isDark ? "#93c5fd" : "#1e40af" },
                ]}
              >
                Supervisión del Cuerpo Técnico
              </Text>
              <Text
                style={[
                  styles.coachRoleDesc,
                  { color: isDark ? "#cbd5e1" : "#3b82f6" },
                ]}
              >
                Tu entrenador es el encargado de diseñar tus dietas y registrar
                tus medidas corporales en cada chequeo.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#2563eb" />
          </TouchableOpacity>

          {/* 2. PLAN ACTIVO */}
          {plan ? (
            <View
              style={[
                styles.planCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.planHeaderRow}>
                <View
                  style={[
                    styles.badgeTipo,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Text
                    style={[styles.badgeTipoTxt, { color: colors.primary }]}
                  >
                    {plan.tipo_dieta.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.vigenciaTxt, { color: colors.subtext }]}>
                  Hasta: {formatearFecha(plan.fecha_fin)}
                </Text>
              </View>

              <Text style={[styles.planNombre, { color: colors.text }]}>
                {plan.titulo_plan}
              </Text>
              {plan.observaciones ? (
                <Text
                  style={[styles.observacionesTxt, { color: colors.subtext }]}
                >
                  {plan.observaciones}
                </Text>
              ) : null}

              {/* MACRONUTRIENTES OBJETIVO */}
              <View style={styles.macrosRow}>
                <View
                  style={[
                    styles.macroPill,
                    { backgroundColor: isDark ? "#450a0a" : "#fef2f2" },
                  ]}
                >
                  <Text style={[styles.macroPillVal, { color: "#dc2626" }]}>
                    {plan.proteinas_g}g
                  </Text>
                  <Text style={styles.macroPillLbl}>Proteínas (25%)</Text>
                </View>
                <View
                  style={[
                    styles.macroPill,
                    { backgroundColor: isDark ? "#422006" : "#fefce8" },
                  ]}
                >
                  <Text style={[styles.macroPillVal, { color: "#ca8a04" }]}>
                    {plan.carbohidratos_g}g
                  </Text>
                  <Text style={styles.macroPillLbl}>Carbos (50%)</Text>
                </View>
                <View
                  style={[
                    styles.macroPill,
                    { backgroundColor: isDark ? "#172554" : "#eff6ff" },
                  ]}
                >
                  <Text style={[styles.macroPillVal, { color: "#2563eb" }]}>
                    {plan.grasas_g}g
                  </Text>
                  <Text style={styles.macroPillLbl}>Grasas (25%)</Text>
                </View>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.emptyPlanCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="restaurant-outline"
                size={32}
                color={colors.subtext}
              />
              <Text style={[styles.emptyPlanTitle, { color: colors.text }]}>
                Sin Plan Asignado por el Entrenador
              </Text>
              <Text style={[styles.emptyPlanSub, { color: colors.subtext }]}>
                Tu entrenador formulará tu plan calórico en base a tus medidas
                antropométricas. Mientras tanto, puedes registrar tus consumos
                diarios con normalidad.
              </Text>
            </View>
          )}

          {/* 3. SEMÁFORO DE ADHERENCIA SEMANAL */}
          <View
            style={[
              styles.adherenciaCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.adherenciaTitle, { color: colors.text }]}>
              Tu Cumplimiento Semanal
            </Text>
            <Text style={[styles.adherenciaSub, { color: colors.subtext }]}>
              Porcentaje alcanzado en los últimos 7 días
            </Text>

            <View style={styles.semanaRow}>
              {(data?.cumplimiento_semanal || []).map((dia, idx) => (
                <View key={idx} style={styles.diaCol}>
                  <Text style={[styles.diaNombre, { color: colors.subtext }]}>
                    {dia.dia}
                  </Text>
                  <View
                    style={[
                      styles.diaPill,
                      {
                        backgroundColor:
                          dia.estado === "sin_plan"
                            ? colors.inputBg
                            : dia.porcentaje >= 90 && dia.porcentaje <= 110
                              ? isDark
                                ? "#052e16"
                                : "#dcfce7"
                              : isDark
                                ? "#450a0a"
                                : "#fee2e2",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.diaPct,
                        {
                          color:
                            dia.estado === "sin_plan"
                              ? colors.subtext
                              : dia.porcentaje >= 90 && dia.porcentaje <= 110
                                ? "#16a34a"
                                : "#dc2626",
                        },
                      ]}
                    >
                      {dia.estado === "sin_plan" ? "--" : `${dia.porcentaje}%`}
                    </Text>
                  </View>
                  <Text style={[styles.diaFecha, { color: colors.subtext }]}>
                    {dia.fecha}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* 4. HISTORIAL DE PLANES PASADOS */}
          <View
            style={[
              styles.historialCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={styles.historialHeaderBtn}
              onPress={() => setVerHistorial(!verHistorial)}
              activeOpacity={0.7}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Ionicons
                  name="time-outline"
                  size={17}
                  color={colors.primary}
                />
                <Text style={[styles.adherenciaTitle, { color: colors.text }]}>
                  Historial de Planes
                </Text>
              </View>
              <Ionicons
                name={verHistorial ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.subtext}
              />
            </TouchableOpacity>

            {verHistorial && (
              <View style={{ marginTop: 10, gap: 8 }}>
                {!data?.planes_pasados || data.planes_pasados.length === 0 ? (
                  <Text
                    style={[styles.emptyConsumos, { color: colors.subtext }]}
                  >
                    No tienes planes anteriores finalizados.
                  </Text>
                ) : (
                  data.planes_pasados.map((p) => (
                    <View
                      key={p.id}
                      style={[
                        styles.planPasadoItem,
                        {
                          backgroundColor: colors.inputBg,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.planPasadoTitulo,
                          { color: colors.text },
                        ]}
                      >
                        {p.titulo_plan}
                      </Text>
                      <Text
                        style={[
                          styles.planPasadoMeta,
                          { color: colors.subtext },
                        ]}
                      >
                        {p.tipo_dieta} • {p.calorias_objetivo} Kcal • Finalizó
                        el {formatearFecha(p.fecha_fin)}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            )}
          </View>
        </>
      )}

      {/* MODAL PARA REGISTRAR CALORÍAS */}
      <RegistrarConsumoModal
        visible={modalConsumoVisible}
        onClose={() => setModalConsumoVisible(false)}
        onSuccess={() => cargarDatos(true)}
      />

      {/* MODAL GUÍA DE APOYO PARA EL ATLETA */}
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
                  <Ionicons name="nutrition" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>
                    Nutrición y Medidas Físicas
                  </Text>
                  <Text
                    style={[styles.guiaSubtitle, { color: colors.subtext }]}
                  >
                    ¿Cómo funciona tu seguimiento nutricional?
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
                  styles.guiaHighlightBox,
                  {
                    backgroundColor: isDark ? "#082f49" : "#eff6ff",
                    borderColor: isDark ? "#0284c7" : "#bfdbfe",
                  },
                ]}
              >
                <View style={styles.guiaHighlightHeader}>
                  <Ionicons name="shield-checkmark" size={16} color="#0284c7" />
                  <Text
                    style={[
                      styles.guiaHighlightTitle,
                      { color: isDark ? "#7dd3fc" : "#0369a1" },
                    ]}
                  >
                    El Entrenador Formula tus Planes y Medidas
                  </Text>
                </View>
                <Text
                  style={[
                    styles.guiaHighlightDesc,
                    { color: isDark ? "#e0f2fe" : "#1e40af" },
                  ]}
                >
                  Como atleta,{" "}
                  <Text style={{ fontWeight: "bold" }}>
                    no puedes crear tus propios planes ni alterar tus medidas
                    físicas
                  </Text>
                  . Tu entrenador es el único profesional facultado para:
                </Text>
                <View style={styles.bulletsList}>
                  <Text
                    style={[
                      styles.bulletItem,
                      { color: isDark ? "#e0f2fe" : "#1e40af" },
                    ]}
                  >
                    • Registrar tu peso, estatura y pliegues cutáneos (Yuhasz /
                    ISAK).
                  </Text>
                  <Text
                    style={[
                      styles.bulletItem,
                      { color: isDark ? "#e0f2fe" : "#1e40af" },
                    ]}
                  >
                    • Calcular y ajustar tu requerimiento calórico diario.
                  </Text>
                  <Text
                    style={[
                      styles.bulletItem,
                      { color: isDark ? "#e0f2fe" : "#1e40af" },
                    ]}
                  >
                    • Asignar las fechas de vigencia de cada etapa dietética.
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
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>
                    Registra Tus Comidas Diarias
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    Tu deber como atleta es ingresar las calorías que consumes
                    durante el día pulsando en el botón{" "}
                    <Text style={{ fontWeight: "bold", color: colors.primary }}>
                      "Registrar"
                    </Text>{" "}
                    (desayunos, almuerzos, cenas y snacks).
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
                    Cumple Tu Meta Calórica
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    El medidor te indicará cuántas calorías has consumido y
                    cuántas te quedan pendientes. Intenta mantener tu adherencia
                    entre el 90% y el 110% de la meta asignada.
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
                    Solicita Evaluaciones a Tu Entrenador
                  </Text>
                  <Text style={[styles.stepDesc, { color: colors.subtext }]}>
                    Si notas cambios drásticos en tu peso o sientes fatiga
                    persistente, comunícaselo a tu entrenador para que programe
                    un nuevo chequeo físico antropométrico.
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

      {/* MODAL CONFIRMACIÓN ELIMINAR CONSUMO */}
      <Modal
        visible={deleteConsumoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          !eliminandoConsumo && setDeleteConsumoModalVisible(false)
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
              ¿Anular Este Consumo?
            </Text>

            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              ¿Deseas retirar el registro de{" "}
              <Text style={{ fontWeight: "bold", color: colors.text }}>
                {consumoAEliminar?.tipo_comida} (+
                {consumoAEliminar?.kcal_totales} kcal)
              </Text>
              ? Tus calorías diarias se recalcularán automáticamente.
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
                onPress={() => setDeleteConsumoModalVisible(false)}
                disabled={eliminandoConsumo}
              >
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={ejecutarEliminarConsumo}
                disabled={eliminandoConsumo}
              >
                {eliminandoConsumo ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={15} color="#ffffff" />
                    <Text style={styles.deleteBtnText}>Sí, Anular</Text>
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
  container: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    paddingBottom: 35,
    gap: 12,
  },
  todayCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  todayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleWithSync: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  syncBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  helpBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  todayTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  todaySub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  btnRegistrar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  btnRegistrarTxt: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  gaugeContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderRadius: 12,
  },
  gaugeItem: {
    alignItems: "center",
  },
  gaugeNum: {
    fontSize: 18,
    fontWeight: "900",
  },
  gaugeLbl: {
    fontSize: 10.5,
    marginTop: 2,
  },
  gaugeDivider: {
    width: 1,
    height: 26,
  },
  barTrack: {
    height: 7,
    borderRadius: 3.5,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3.5,
  },
  consumosBox: {
    marginTop: 4,
    gap: 6,
  },
  consumosTitle: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  emptyConsumos: {
    fontSize: 11.5,
    fontStyle: "italic",
    paddingVertical: 4,
  },
  consumoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    gap: 8,
  },
  consumoTipo: {
    fontSize: 13,
    fontWeight: "bold",
  },
  consumoHora: {
    fontSize: 10.5,
  },
  consumoKcal: {
    fontSize: 13,
    fontWeight: "bold",
  },
  btnDeleteConsumo: {
    padding: 4,
  },
  coachRoleNotice: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  coachRoleTitle: {
    fontSize: 12,
    fontWeight: "700",
  },
  coachRoleDesc: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 1,
  },
  planCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  planHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badgeTipo: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeTipoTxt: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  vigenciaTxt: {
    fontSize: 11,
  },
  planNombre: {
    fontSize: 15,
    fontWeight: "bold",
  },
  observacionesTxt: {
    fontSize: 12,
    lineHeight: 17,
  },
  macrosRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 2,
  },
  macroPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  macroPillVal: {
    fontSize: 13,
    fontWeight: "bold",
  },
  macroPillLbl: {
    fontSize: 9.5,
    opacity: 0.8,
    marginTop: 2,
  },
  emptyPlanCard: {
    padding: 22,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  emptyPlanTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  emptyPlanSub: {
    fontSize: 11.5,
    textAlign: "center",
    lineHeight: 16,
  },
  adherenciaCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  adherenciaTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  adherenciaSub: {
    fontSize: 11,
  },
  semanaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  diaCol: {
    alignItems: "center",
    gap: 3,
  },
  diaNombre: {
    fontSize: 9.5,
    fontWeight: "bold",
  },
  diaPill: {
    width: 38,
    height: 26,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  diaPct: {
    fontSize: 9.5,
    fontWeight: "bold",
  },
  diaFecha: {
    fontSize: 9,
  },
  historialCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  historialHeaderBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  planPasadoItem: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 2,
  },
  planPasadoTitulo: {
    fontSize: 12.5,
    fontWeight: "bold",
  },
  planPasadoMeta: {
    fontSize: 11,
  },

  /* MODAL DE GUÍA / APOYO */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  guiaModalCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    maxHeight: "85%",
    width: "100%",
    maxWidth: 480,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: "bold",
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
    fontSize: 11,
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
    paddingVertical: 8,
    gap: 10,
  },
  guiaHighlightBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  guiaHighlightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  guiaHighlightTitle: {
    fontSize: 12.5,
    fontWeight: "bold",
  },
  guiaHighlightDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  bulletsList: {
    marginTop: 2,
    gap: 3,
  },
  bulletItem: {
    fontSize: 11,
    lineHeight: 15,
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
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  stepNumberText: {
    color: "#ffffff",
    fontSize: 11.5,
    fontWeight: "bold",
  },
  stepTitle: {
    fontSize: 12.5,
    fontWeight: "bold",
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 11,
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

  /* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */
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
