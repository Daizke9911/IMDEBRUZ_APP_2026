import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import {
  AtletaNutricionApiService,
  AtletaNutricionDashboardData,
} from "@/services/atletaNutricion.service";
import RegistrarConsumoModal from "./RegistrarConsumoModal";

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
  const [verHistorial, setVerHistorial] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const res = await AtletaNutricionApiService.obtenerMiPlan();
      setData(res);
    } catch {
      notify.error("Error", "No se pudo cargar tu plan nutricional.");
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarConsumo = (id: number) => {
    Alert.alert("Eliminar Registro", "¿Deseas anular este consumo de tu día?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await AtletaNutricionApiService.eliminarConsumo(id);
            notify.success("Eliminado", "Registro calórico eliminado.");
            cargarDatos();
          } catch {
            notify.error("Error", "No se pudo eliminar el registro.");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingTxt, { color: colors.subtext }]}>
          Cargando tu plan nutricional...
        </Text>
      </View>
    );
  }

  const plan = data?.plan_activo;
  const pct = data?.porcentaje_hoy || 0;

  return (
    <View style={styles.container}>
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
                onPress={cargarDatos}
                style={[styles.syncBtn, { backgroundColor: colors.inputBg }]}
                activeOpacity={0.7}
              >
                <Ionicons name="refresh" size={13} color={colors.subtext} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.todaySub, { color: colors.subtext }]}>
              {plan
                ? `Meta Diaria: ${data?.meta_kcal} kcal`
                : "Sin meta establecida"}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.btnRegistrar, { backgroundColor: colors.primary }]}
            onPress={() => setModalConsumoVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={16} color="#ffffff" />
            <Text style={styles.btnRegistrarTxt}>Registrar</Text>
          </TouchableOpacity>
        </View>

        {/* MEDIDOR DE CALORÍAS */}
        <View
          style={[styles.gaugeContainer, { backgroundColor: colors.inputBg }]}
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
            style={[styles.gaugeDivider, { backgroundColor: colors.border }]}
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
            style={[styles.gaugeDivider, { backgroundColor: colors.border }]}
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
        <View style={[styles.barTrack, { backgroundColor: colors.inputBg }]}>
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
                  <Text style={[styles.consumoTipo, { color: colors.text }]}>
                    {c.tipo_comida}
                  </Text>
                  <Text style={[styles.consumoHora, { color: colors.subtext }]}>
                    Estimado: {c.proteinas_totales}g P •{" "}
                    {c.carbohidratos_totales}g C • {c.grasas_totales}g G
                  </Text>
                </View>
                <Text style={[styles.consumoKcal, { color: colors.primary }]}>
                  +{c.kcal_totales} kcal
                </Text>
                <TouchableOpacity
                  onPress={() => handleEliminarConsumo(c.id)}
                  style={styles.btnDeleteConsumo}
                >
                  <Ionicons name="trash-outline" size={14} color="#dc2626" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </View>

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
              <Text style={[styles.badgeTipoTxt, { color: colors.primary }]}>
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
            <Text style={[styles.observacionesTxt, { color: colors.subtext }]}>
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
            Sin Plan Activo Asignado
          </Text>
          <Text style={[styles.emptyPlanSub, { color: colors.subtext }]}>
            Tu entrenador aún no ha programado una dieta para estas fechas.
            Puedes registrar tus consumos diarios con normalidad.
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
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons name="time-outline" size={17} color={colors.primary} />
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
              <Text style={[styles.emptyConsumos, { color: colors.subtext }]}>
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
                    style={[styles.planPasadoTitulo, { color: colors.text }]}
                  >
                    {p.titulo_plan}
                  </Text>
                  <Text
                    style={[styles.planPasadoMeta, { color: colors.subtext }]}
                  >
                    {p.tipo_dieta} • {p.calorias_objetivo} Kcal • Finalizó el{" "}
                    {formatearFecha(p.fecha_fin)}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
      </View>

      {/* MODAL PARA REGISTRAR CALORÍAS */}
      <RegistrarConsumoModal
        visible={modalConsumoVisible}
        onClose={() => setModalConsumoVisible(false)}
        onSuccess={cargarDatos}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 12,
  },
  centerBox: {
    paddingVertical: 60,
    alignItems: "center",
  },
  loadingTxt: {
    fontSize: 13,
    marginTop: 10,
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
});
