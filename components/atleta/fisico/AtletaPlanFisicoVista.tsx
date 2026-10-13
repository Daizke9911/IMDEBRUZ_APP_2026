import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import {
  FisicoApiService,
  PlanFisicoItem,
  PlanFisicoPrueba,
} from "@/services/fisico.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";

import AtletaPlanFisicoSkeleton from "./skeleton/AtletaPlanFisicoSkeleton";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatearFecha = (raw?: string | null): string => {
  if (!raw) return "N/A";
  const limpia = raw.split("T")[0];
  const partes = limpia.split("-");
  if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
  return limpia;
};

const estadoConfig = (estado: PlanFisicoItem["estado"], isDark: boolean) => {
  switch (estado) {
    case "activo":
      return {
        label: "Activo",
        color: isDark ? "#4ade80" : "#16a34a",
        bg: isDark ? "#052e16" : "#dcfce7",
        border: isDark ? "#166534" : "#86efac",
        icon: "radio-button-on" as const,
      };
    case "completado":
      return {
        label: "Completado",
        color: isDark ? "#60a5fa" : "#2563eb",
        bg: isDark ? "#1e3a5f" : "#dbeafe",
        border: isDark ? "#1d4ed8" : "#93c5fd",
        icon: "checkmark-circle" as const,
      };
    case "finalizado":
      return {
        label: "Finalizado",
        color: isDark ? "#fbbf24" : "#d97706",
        bg: isDark ? "#451a03" : "#fef3c7",
        border: isDark ? "#92400e" : "#fcd34d",
        icon: "flag" as const,
      };
    case "inactivo":
    default:
      return {
        label: "Inactivo",
        color: isDark ? "#94a3b8" : "#64748b",
        bg: isDark ? "#1e293b" : "#f1f5f9",
        border: isDark ? "#334155" : "#cbd5e1",
        icon: "pause-circle" as const,
      };
  }
};

// ─── Sub-componentes ──────────────────────────────────────────────────────────

interface PruebaResultadosProps {
  prueba: PlanFisicoPrueba;
  isDark: boolean;
  colors: any;
}

function PruebaConResultados({ prueba, isDark, colors }: PruebaResultadosProps) {
  const [expandida, setExpandida] = useState(false);
  const resultados = prueba.resultados || [];
  const ultimoResultado = resultados.length > 0 ? resultados[resultados.length - 1] : null;

  return (
    <View
      style={[
        styles.pruebaCard,
        { borderColor: colors.border, backgroundColor: colors.inputBg },
      ]}
    >
      <TouchableOpacity
        onPress={() => setExpandida(!expandida)}
        activeOpacity={0.85}
      >
        <View style={styles.pruebaHeaderRow}>
          <View
            style={[
              styles.pruebaIconBg,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons
              name="barbell-outline"
              size={14}
              color={colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.pruebaNombre, { color: colors.text }]}>
              {prueba.nombre_prueba}
            </Text>
            {prueba.unidad_medida ? (
              <Text style={[styles.pruebaUnidad, { color: colors.subtext }]}>
                {prueba.unidad_medida}
              </Text>
            ) : null}
          </View>
          {ultimoResultado ? (
            <View style={styles.ultimoResultadoWrapper}>
              <Text
                style={[styles.ultimoResultadoValor, { color: colors.primary }]}
              >
                {ultimoResultado.valor}
                {prueba.unidad_medida ? ` ${prueba.unidad_medida}` : ""}
              </Text>
              <Text
                style={[styles.ultimoResultadoLabel, { color: colors.subtext }]}
              >
                último
              </Text>
            </View>
          ) : null}
          <Ionicons
            name={expandida ? "chevron-up" : "chevron-down"}
            size={14}
            color={colors.subtext}
            style={{ marginLeft: 6 }}
          />
        </View>
      </TouchableOpacity>

      {expandida && resultados.length > 0 && (
        <View
          style={[
            styles.historialResultados,
            { borderColor: colors.border },
          ]}
        >
          <Text
            style={[styles.historialResultadosTitle, { color: colors.subtext }]}
          >
            Historial de resultados
          </Text>
          {resultados.map((r) => (
            <View key={r.id} style={styles.resultadoHistorialRow}>
              <View style={styles.resultadoHistorialLeft}>
                <Text
                  style={[styles.resultadoHistorialValor, { color: colors.primary }]}
                >
                  {r.valor}
                  {prueba.unidad_medida ? ` ${prueba.unidad_medida}` : ""}
                </Text>
                {r.observaciones ? (
                  <Text
                    style={[
                      styles.resultadoHistorialObs,
                      { color: colors.subtext },
                    ]}
                    numberOfLines={2}
                  >
                    {r.observaciones}
                  </Text>
                ) : null}
              </View>
              <Text
                style={[styles.resultadoHistorialFecha, { color: colors.subtext }]}
              >
                {formatearFecha(r.fecha_registro)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {expandida && resultados.length === 0 && (
        <Text style={[styles.sinResultadosTxt, { color: colors.subtext }]}>
          Sin resultados registrados aún.
        </Text>
      )}
    </View>
  );
}

// ─── Vista Principal ──────────────────────────────────────────────────────────

export default function AtletaPlanFisicoVista() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [loading, setLoading] = useState(true);
  const [planes, setPlanes] = useState<PlanFisicoItem[]>([]);
  const [planesExpandidos, setPlanesExpandidos] = useState<
    Record<number, boolean>
  >({});

  const cargarPlanes = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const data = await FisicoApiService.listarPlanes();
      // Ordenar: activos primero, luego por fecha_inicio desc
      const ordenados = [...data].sort((a, b) => {
        if (a.estado === "activo" && b.estado !== "activo") return -1;
        if (b.estado === "activo" && a.estado !== "activo") return 1;
        return (b.fecha_inicio || "").localeCompare(a.fecha_inicio || "");
      });
      setPlanes(ordenados);

      // Auto-expandir planes activos
      const expandidos: Record<number, boolean> = {};
      ordenados.forEach((p) => {
        if (p.estado === "activo") expandidos[p.id] = true;
      });
      setPlanesExpandidos(expandidos);
    } catch {
      notify.error("Error", "No se pudieron cargar tus planes físicos.");
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarPlanes();
  }, []);

  const { refreshControl } = usePullToRefresh(() => cargarPlanes(true));

  const toggleExpandirPlan = (planId: number) => {
    setPlanesExpandidos((prev) => ({
      ...prev,
      [planId]: !prev[planId],
    }));
  };

  if (loading) {
    return <AtletaPlanFisicoSkeleton />;
  }

  const planesActivos = planes.filter((p) => p.estado === "activo");
  const planesHistorial = planes.filter((p) => p.estado !== "activo");

  const renderPlan = (plan: PlanFisicoItem) => {
    const cfg = estadoConfig(plan.estado, isDark);
    const expandido = planesExpandidos[plan.id] ?? false;
    const pruebas = plan.pruebas || [];

    return (
      <View
        key={plan.id}
        style={[
          styles.planCard,
          {
            backgroundColor: colors.card,
            borderColor: plan.estado === "activo" ? cfg.border : colors.border,
            shadowColor:
              plan.estado === "activo" ? cfg.color : colors.primary,
          },
        ]}
      >
        {/* CABECERA DEL PLAN */}
        <TouchableOpacity
          onPress={() => toggleExpandirPlan(plan.id)}
          activeOpacity={0.85}
        >
          <View style={styles.planTopRow}>
            <View
              style={[
                styles.estadoBadge,
                { backgroundColor: cfg.bg, borderColor: cfg.border },
              ]}
            >
              <Ionicons name={cfg.icon} size={11} color={cfg.color} />
              <Text style={[styles.estadoBadgeText, { color: cfg.color }]}>
                {cfg.label.toUpperCase()}
              </Text>
            </View>
            <Ionicons
              name={expandido ? "chevron-up" : "chevron-down"}
              size={16}
              color={colors.subtext}
            />
          </View>

          <Text
            style={[styles.planNombre, { color: colors.text }]}
            numberOfLines={2}
          >
            {plan.nombre_plan}
          </Text>

          <View style={styles.planMetaRow}>
            <View style={styles.metaItem}>
              <Ionicons
                name="calendar-outline"
                size={12}
                color={colors.primary}
              />
              <Text style={[styles.metaText, { color: colors.subtext }]}>
                {formatearFecha(plan.fecha_inicio)}
                {plan.fecha_fin
                  ? ` → ${formatearFecha(plan.fecha_fin)}`
                  : ""}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons
                name="barbell-outline"
                size={12}
                color={colors.subtext}
              />
              <Text style={[styles.metaText, { color: colors.subtext }]}>
                {pruebas.length} prueba{pruebas.length !== 1 ? "s" : ""}
              </Text>
            </View>
          </View>

          {plan.objetivos ? (
            <Text
              style={[
                styles.planObjetivos,
                { color: colors.subtext },
              ]}
              numberOfLines={expandido ? undefined : 2}
            >
              {plan.objetivos}
            </Text>
          ) : null}

          {plan.observaciones && expandido ? (
            <View
              style={[
                styles.observacionesBox,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="information-circle-outline"
                size={14}
                color={colors.primary}
              />
              <Text
                style={[styles.observacionesTxt, { color: colors.text }]}
                numberOfLines={4}
              >
                {plan.observaciones}
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>

        {/* PRUEBAS EXPANDIDAS */}
        {expandido && (
          <View
            style={[styles.pruebasSection, { borderColor: colors.border }]}
          >
            <Text
              style={[styles.pruebasSectionTitle, { color: colors.text }]}
            >
              Pruebas y Resultados
            </Text>
            {pruebas.length === 0 ? (
              <View style={styles.sinPruebasBox}>
                <Ionicons
                  name="clipboard-outline"
                  size={26}
                  color={colors.subtext}
                />
                <Text
                  style={[styles.sinPruebasTxt, { color: colors.subtext }]}
                >
                  Tu entrenador aún no ha configurado pruebas para este plan.
                </Text>
              </View>
            ) : (
              pruebas.map((p) => (
                <PruebaConResultados
                  key={p.id}
                  prueba={p}
                  isDark={isDark}
                  colors={colors}
                />
              ))
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {/* ENCABEZADO */}
      <View style={styles.encabezadoRow}>
        <View
          style={[
            styles.encabezadoIconBg,
            { backgroundColor: colors.primarySoft },
          ]}
        >
          <Ionicons name="barbell" size={22} color={colors.primary} />
        </View>
        <View>
          <Text style={[styles.moduloTitle, { color: colors.text }]}>
            Mi Plan Físico
          </Text>
          <Text style={[styles.moduloSubtitle, { color: colors.subtext }]}>
            {planes.length} plan{planes.length !== 1 ? "es" : ""} registrado
            {planes.length !== 1 ? "s" : ""}
          </Text>
        </View>
      </View>

      {planes.length === 0 ? (
        <View
          style={[
            styles.sinPlanesCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="barbell-outline"
            size={40}
            color={colors.subtext}
          />
          <Text style={[styles.sinPlanesTitle, { color: colors.text }]}>
            Sin planes físicos asignados
          </Text>
          <Text style={[styles.sinPlanesSub, { color: colors.subtext }]}>
            Tu entrenador aún no ha creado un plan físico para ti. Cuando lo
            haga, lo verás aquí con todas tus pruebas y resultados.
          </Text>
        </View>
      ) : (
        <>
          {/* PLANES ACTIVOS */}
          {planesActivos.length > 0 && (
            <>
              <View style={styles.seccionHeader}>
                <View
                  style={[
                    styles.seccionDot,
                    { backgroundColor: "#16a34a" },
                  ]}
                />
                <Text style={[styles.seccionTitle, { color: colors.text }]}>
                  Plan Vigente
                </Text>
              </View>
              {planesActivos.map(renderPlan)}
            </>
          )}

          {/* HISTORIAL */}
          {planesHistorial.length > 0 && (
            <>
              <View style={[styles.seccionHeader, { marginTop: 8 }]}>
                <View
                  style={[
                    styles.seccionDot,
                    { backgroundColor: colors.subtext },
                  ]}
                />
                <Text style={[styles.seccionTitle, { color: colors.text }]}>
                  Historial de Planes
                </Text>
              </View>
              {planesHistorial.map(renderPlan)}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  loadingCenter: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 12,
  },
  loadingTxt: { fontSize: 13 },

  encabezadoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  encabezadoIconBg: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
  },
  moduloTitle: { fontSize: 19, fontWeight: "bold" },
  moduloSubtitle: { fontSize: 12, marginTop: 2 },

  seccionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  seccionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  seccionTitle: { fontSize: 14, fontWeight: "700" },

  // Plan card
  planCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 14,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  planTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 6,
  },
  estadoBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  estadoBadgeText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  planNombre: {
    fontSize: 15,
    fontWeight: "700",
    paddingHorizontal: 14,
    marginBottom: 6,
  },
  planMetaRow: {
    flexDirection: "row",
    gap: 14,
    paddingHorizontal: 14,
    marginBottom: 8,
    flexWrap: "wrap",
  },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12 },
  planObjetivos: {
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  observacionesBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  observacionesTxt: { flex: 1, fontSize: 12, lineHeight: 17 },

  // Pruebas
  pruebasSection: {
    borderTopWidth: 1,
    padding: 12,
    gap: 6,
  },
  pruebasSectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  sinPruebasBox: {
    alignItems: "center",
    paddingVertical: 18,
    gap: 6,
  },
  sinPruebasTxt: { fontSize: 12, textAlign: "center", maxWidth: 250 },

  // Tarjeta de prueba
  pruebaCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    marginBottom: 6,
  },
  pruebaHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pruebaIconBg: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  pruebaNombre: { fontSize: 13, fontWeight: "600" },
  pruebaUnidad: { fontSize: 11, marginTop: 1 },
  ultimoResultadoWrapper: { alignItems: "flex-end" },
  ultimoResultadoValor: { fontSize: 14, fontWeight: "700" },
  ultimoResultadoLabel: { fontSize: 10 },

  // Historial resultados
  historialResultados: {
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 8,
    gap: 5,
  },
  historialResultadosTitle: { fontSize: 11, marginBottom: 4 },
  resultadoHistorialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 5,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  resultadoHistorialLeft: { flex: 1, gap: 2 },
  resultadoHistorialValor: { fontSize: 13, fontWeight: "700" },
  resultadoHistorialObs: { fontSize: 11 },
  resultadoHistorialFecha: { fontSize: 11, paddingLeft: 8 },
  sinResultadosTxt: {
    fontSize: 12,
    fontStyle: "italic",
    paddingTop: 6,
  },

  // Empty state
  sinPlanesCard: {
    alignItems: "center",
    padding: 32,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
    marginTop: 8,
  },
  sinPlanesTitle: { fontSize: 16, fontWeight: "bold", textAlign: "center" },
  sinPlanesSub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    maxWidth: 290,
  },
});
