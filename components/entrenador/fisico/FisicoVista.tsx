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
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import {
  FisicoApiService,
  PlanFisicoItem,
  PlanFisicoPrueba,
  AgregarPruebaPayload,
} from "@/services/fisico.service";
import { AtletaApiService, AtletaItem } from "@/services/atleta.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { api } from "@/services/api";
import CrearPlanFisicoModal from "./CrearPlanFisicoModal";
import RegistrarResultadoModal from "./RegistrarResultadoModal";
import FisicoSkeleton from "./skeleton/FisicoSkeleton";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatearFecha = (raw?: string | null): string => {
  if (!raw) return "N/A";
  const limpia = raw.split("T")[0];
  const partes = limpia.split("-");
  if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
  return limpia;
};

const resolverUrlFoto = (url?: string | null): string | null => {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const baseHost = api.defaults?.baseURL
    ? api.defaults.baseURL.replace(/\/api.*$/, "").replace(/\/v1.*$/, "")
    : "";
  const cleanPath = url.replace(/^\/?(public\/|storage\/)*/i, "");
  return baseHost ? `${baseHost}/storage/${cleanPath}` : `/storage/${cleanPath}`;
};

const estadoConfig = (
  estado: PlanFisicoItem["estado"],
  isDark: boolean,
) => {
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

// ─── Componente Principal ─────────────────────────────────────────────────────

export default function FisicoVista() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  // Estados de carga
  const [loadingAtletas, setLoadingAtletas] = useState(true);
  const [loadingPlanes, setLoadingPlanes] = useState(false);

  // Datos principales
  const [atletas, setAtletas] = useState<AtletaItem[]>([]);
  const [atletaSeleccionado, setAtletaSeleccionado] =
    useState<AtletaItem | null>(null);
  const [planes, setPlanes] = useState<PlanFisicoItem[]>([]);
  const [planExpandido, setPlanExpandido] = useState<number | null>(null);

  // Modal selector de atleta
  const [modalSelectorVisible, setModalSelectorVisible] = useState(false);
  const [searchAtletaQuery, setSearchAtletaQuery] = useState("");

  // Modal crear / editar plan
  const [modalCrearPlanVisible, setModalCrearPlanVisible] = useState(false);
  const [planAEditar, setPlanAEditar] = useState<PlanFisicoItem | null>(null);

  // Modal registrar resultado
  const [modalResultadoVisible, setModalResultadoVisible] = useState(false);
  const [pruebaSeleccionada, setPruebaSeleccionada] =
    useState<PlanFisicoPrueba | null>(null);
  const [planParaResultado, setPlanParaResultado] =
    useState<PlanFisicoItem | null>(null);

  // Modal agregar prueba (inline dentro del plan)
  const [modalAgregarPruebaVisible, setModalAgregarPruebaVisible] =
    useState(false);
  const [planParaPrueba, setPlanParaPrueba] = useState<PlanFisicoItem | null>(
    null,
  );
  const [nuevaPruebaForm, setNuevaPruebaForm] = useState<AgregarPruebaPayload>(
    { nombre_prueba: "", unidad_medida: "" },
  );
  const [guardandoPrueba, setGuardandoPrueba] = useState(false);

  // Eliminación
  const [eliminandoPlanId, setEliminandoPlanId] = useState<number | null>(null);
  const [eliminandoPruebaId, setEliminandoPruebaId] = useState<number | null>(
    null,
  );

  // ─── Carga de datos ──────────────────────────────────────────────────────

  useEffect(() => {
    cargarAtletas();
  }, []);

  const cargarAtletas = async (silencioso = false) => {
    try {
      if (!silencioso) setLoadingAtletas(true);
      const res = await AtletaApiService.listar({ perPage: 100 });
      const lista = res.data || [];
      setAtletas(lista);
      if (lista.length > 0) {
        const actual = atletaSeleccionado
          ? lista.find((a) => a.id === atletaSeleccionado.id) || lista[0]
          : lista[0];
        await cargarPlanes(actual, silencioso);
      } else {
        setAtletaSeleccionado(null);
        setPlanes([]);
      }
    } catch {
      notify.error("Error", "No se pudo cargar la nómina de atletas.");
    } finally {
      if (!silencioso) setLoadingAtletas(false);
    }
  };

  const cargarPlanes = async (atleta: AtletaItem, silencioso = false) => {
    setAtletaSeleccionado(atleta);
    setModalSelectorVisible(false);
    setSearchAtletaQuery("");
    try {
      if (!silencioso) setLoadingPlanes(true);
      const data = await FisicoApiService.obtenerHistorialAtleta(atleta.id);
      // Ordena: activo primero, luego por fecha_inicio desc
      const ordenados = [...data].sort((a, b) => {
        if (a.estado === "activo" && b.estado !== "activo") return -1;
        if (b.estado === "activo" && a.estado !== "activo") return 1;
        return (b.fecha_inicio || "").localeCompare(a.fecha_inicio || "");
      });
      setPlanes(ordenados);
    } catch {
      notify.error(
        "Error",
        `No se pudieron cargar los planes de ${atleta.nombre}.`,
      );
    } finally {
      if (!silencioso) setLoadingPlanes(false);
    }
  };

  const recargarSilencioso = useCallback(async () => {
    await cargarAtletas(true);
  }, [atletaSeleccionado]);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  // ─── Acciones de planes ──────────────────────────────────────────────────

  const handleEliminarPlan = (plan: PlanFisicoItem) => {
    notify.showConfirm({
      title: "Eliminar Plan",
      message: `¿Eliminar "${plan.nombre_plan}"? Esta acción no se puede deshacer.`,
      confirmText: "Eliminar",
      isDestructive: true,
      onConfirm: async () => {
        try {
          setEliminandoPlanId(plan.id);
          await FisicoApiService.eliminarPlan(plan.id);
          notify.success("Plan eliminado", `"${plan.nombre_plan}" fue eliminado.`);
          if (atletaSeleccionado) await cargarPlanes(atletaSeleccionado, true);
        } catch {
          notify.error("Error", "No se pudo eliminar el plan.");
        } finally {
          setEliminandoPlanId(null);
        }
      },
    });
  };

  const handleFinalizarPlan = (plan: PlanFisicoItem) => {
    notify.showConfirm({
      title: "Finalizar Plan",
      message: `¿Marcar "${plan.nombre_plan}" como finalizado?`,
      confirmText: "Finalizar",
      onConfirm: async () => {
        try {
          await FisicoApiService.finalizarPlan(plan.id);
          notify.success("Plan finalizado", "El estado del plan fue actualizado.");
          if (atletaSeleccionado) await cargarPlanes(atletaSeleccionado, true);
        } catch {
          notify.error("Error", "No se pudo finalizar el plan.");
        }
      },
    });
  };

  // ─── Acciones de pruebas ─────────────────────────────────────────────────

  const handleAgregarPrueba = async () => {
    if (!planParaPrueba || !nuevaPruebaForm.nombre_prueba.trim()) {
      notify.warning("Campo requerido", "El nombre de la prueba es obligatorio.");
      return;
    }
    try {
      setGuardandoPrueba(true);
      await FisicoApiService.agregarPrueba(planParaPrueba.id, {
        nombre_prueba: nuevaPruebaForm.nombre_prueba.trim(),
        unidad_medida: nuevaPruebaForm.unidad_medida?.trim() || null,
      });
      notify.success("Prueba agregada", nuevaPruebaForm.nombre_prueba.trim());
      setModalAgregarPruebaVisible(false);
      setNuevaPruebaForm({ nombre_prueba: "", unidad_medida: "" });
      if (atletaSeleccionado) await cargarPlanes(atletaSeleccionado, true);
    } catch {
      notify.error("Error", "No se pudo agregar la prueba.");
    } finally {
      setGuardandoPrueba(false);
    }
  };

  const handleEliminarPrueba = (plan: PlanFisicoItem, prueba: PlanFisicoPrueba) => {
    notify.showConfirm({
      title: "Eliminar Prueba",
      message: `¿Eliminar la prueba "${prueba.nombre_prueba}" y todos sus resultados?`,
      confirmText: "Eliminar",
      isDestructive: true,
      onConfirm: async () => {
        try {
          setEliminandoPruebaId(prueba.id);
          await FisicoApiService.eliminarPrueba(plan.id, prueba.id);
          notify.success("Prueba eliminada", prueba.nombre_prueba);
          if (atletaSeleccionado) await cargarPlanes(atletaSeleccionado, true);
        } catch {
          notify.error("Error", "No se pudo eliminar la prueba.");
        } finally {
          setEliminandoPruebaId(null);
        }
      },
    });
  };

  // ─── Filtros ─────────────────────────────────────────────────────────────

  const atletasFiltrados = useMemo(() => {
    if (!searchAtletaQuery.trim()) return atletas;
    const q = searchAtletaQuery.toLowerCase();
    return atletas.filter((a) => {
      const nombre = `${a.nombre} ${a.apellido}`.toLowerCase();
      const ci = a.cedula ? String(a.cedula) : "";
      return nombre.includes(q) || ci.includes(q);
    });
  }, [atletas, searchAtletaQuery]);

  // ─── Renders de sub-componentes ──────────────────────────────────────────

  const renderSelectorAtleta = () => (
    <TouchableOpacity
      style={[
        styles.atletaSelectorBtn,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      onPress={() => setModalSelectorVisible(true)}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.atletaAvatarSmall,
          { backgroundColor: colors.primarySoft },
        ]}
      >
        {atletaSeleccionado?.foto_perfil ? (
          <Image
            source={{ uri: resolverUrlFoto(atletaSeleccionado.foto_perfil) || "" }}
            style={styles.atletaAvatarImg}
          />
        ) : (
          <Text style={[styles.atletaAvatarInitials, { color: colors.primary }]}>
            {atletaSeleccionado
              ? `${atletaSeleccionado.nombre.charAt(0)}${atletaSeleccionado.apellido.charAt(0)}`
              : "?"}
          </Text>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.atletaSelectorLabel, { color: colors.subtext }]}>
          Atleta seleccionado
        </Text>
        <Text
          style={[styles.atletaSelectorName, { color: colors.text }]}
          numberOfLines={1}
        >
          {atletaSeleccionado
            ? `${atletaSeleccionado.nombre} ${atletaSeleccionado.apellido}`
            : "Seleccionar atleta..."}
        </Text>
      </View>
      <Ionicons name="chevron-down" size={18} color={colors.subtext} />
    </TouchableOpacity>
  );

  const renderResultados = (prueba: PlanFisicoPrueba) => {
    const resultados = prueba.resultados || [];
    if (resultados.length === 0) {
      return (
        <Text style={[styles.sinResultadosTxt, { color: colors.subtext }]}>
          Sin resultados registrados
        </Text>
      );
    }
    // Muestra los últimos 3 resultados
    return resultados.slice(-3).map((r) => (
      <View
        key={r.id}
        style={[
          styles.resultadoRow,
          { borderColor: colors.border, backgroundColor: colors.inputBg },
        ]}
      >
        <Text style={[styles.resultadoValor, { color: colors.primary }]}>
          {r.valor}
          {prueba.unidad_medida ? ` ${prueba.unidad_medida}` : ""}
        </Text>
        <Text style={[styles.resultadoFecha, { color: colors.subtext }]}>
          {formatearFecha(r.fecha_registro)}
        </Text>
        {r.observaciones ? (
          <Text
            style={[styles.resultadoObs, { color: colors.subtext }]}
            numberOfLines={1}
          >
            {r.observaciones}
          </Text>
        ) : null}
      </View>
    ));
  };

  const renderPrueba = (plan: PlanFisicoItem, prueba: PlanFisicoPrueba) => (
    <View
      key={prueba.id}
      style={[
        styles.pruebaCard,
        { borderColor: colors.border, backgroundColor: colors.card },
      ]}
    >
      <View style={styles.pruebaHeaderRow}>
        <View
          style={[styles.pruebaIconBg, { backgroundColor: colors.primarySoft }]}
        >
          <Ionicons name="barbell-outline" size={15} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.pruebaNombre, { color: colors.text }]}>
            {prueba.nombre_prueba}
          </Text>
          {prueba.unidad_medida ? (
            <Text style={[styles.pruebaUnidad, { color: colors.subtext }]}>
              Unidad: {prueba.unidad_medida}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity
          style={[
            styles.btnRegistrarResultado,
            { backgroundColor: colors.primary },
          ]}
          onPress={() => {
            setPlanParaResultado(plan);
            setPruebaSeleccionada(prueba);
            setModalResultadoVisible(true);
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={14} color="#ffffff" />
          <Text style={styles.btnRegistrarText}>Resultado</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnEliminarPrueba}
          onPress={() => handleEliminarPrueba(plan, prueba)}
          disabled={eliminandoPruebaId === prueba.id}
        >
          {eliminandoPruebaId === prueba.id ? (
            <ActivityIndicator size="small" color={colors.danger} />
          ) : (
            <Ionicons name="trash-outline" size={15} color={colors.danger} />
          )}
        </TouchableOpacity>
      </View>
      <View style={styles.resultadosContainer}>
        {renderResultados(prueba)}
      </View>
    </View>
  );

  const renderPlanCard = (plan: PlanFisicoItem) => {
    const cfg = estadoConfig(plan.estado, isDark);
    const expandido = planExpandido === plan.id;
    const pruebas = plan.pruebas || [];

    return (
      <View
        key={plan.id}
        style={[
          styles.planCard,
          {
            backgroundColor: colors.card,
            borderColor:
              plan.estado === "activo" ? cfg.border : colors.border,
            shadowColor: plan.estado === "activo" ? cfg.color : "#000",
          },
        ]}
      >
        {/* HEADER DEL PLAN */}
        <TouchableOpacity
          onPress={() =>
            setPlanExpandido(expandido ? null : plan.id)
          }
          activeOpacity={0.8}
        >
          <View style={styles.planHeaderRow}>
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
                {plan.fecha_fin ? ` → ${formatearFecha(plan.fecha_fin)}` : ""}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons
                name="barbell-outline"
                size={12}
                color={colors.subtext}
              />
              <Text style={[styles.metaText, { color: colors.subtext }]}>
                {pruebas.length}{" "}
                {pruebas.length === 1 ? "prueba" : "pruebas"}
              </Text>
            </View>
          </View>

          {plan.objetivos ? (
            <Text
              style={[styles.planObjetivos, { color: colors.subtext }]}
              numberOfLines={expandido ? undefined : 2}
            >
              {plan.objetivos}
            </Text>
          ) : null}
        </TouchableOpacity>

        {/* ACCIONES DEL PLAN */}
        <View style={[styles.planActionsRow, { borderColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.planActionBtn, { borderColor: colors.border }]}
            onPress={() => {
              setPlanAEditar(plan);
              setModalCrearPlanVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="create-outline" size={15} color={colors.primary} />
            <Text style={[styles.planActionBtnText, { color: colors.primary }]}>
              Editar
            </Text>
          </TouchableOpacity>

          {plan.estado === "activo" && (
            <TouchableOpacity
              style={[styles.planActionBtn, { borderColor: colors.border }]}
              onPress={() => handleFinalizarPlan(plan)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="flag-outline"
                size={15}
                color={isDark ? "#fbbf24" : "#d97706"}
              />
              <Text
                style={[
                  styles.planActionBtnText,
                  { color: isDark ? "#fbbf24" : "#d97706" },
                ]}
              >
                Finalizar
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.planActionBtn, { borderColor: colors.border }]}
            onPress={() => handleEliminarPlan(plan)}
            disabled={eliminandoPlanId === plan.id}
            activeOpacity={0.8}
          >
            {eliminandoPlanId === plan.id ? (
              <ActivityIndicator size="small" color={colors.danger} />
            ) : (
              <>
                <Ionicons
                  name="trash-outline"
                  size={15}
                  color={colors.danger}
                />
                <Text
                  style={[styles.planActionBtnText, { color: colors.danger }]}
                >
                  Eliminar
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* SECCIÓN EXPANDIDA: PRUEBAS */}
        {expandido && (
          <View style={[styles.pruebasSection, { borderColor: colors.border }]}>
            <View style={styles.pruebasSectionHeader}>
              <Text style={[styles.pruebasSectionTitle, { color: colors.text }]}>
                Pruebas del Plan
              </Text>
              <TouchableOpacity
                style={[
                  styles.btnAgregarPrueba,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setPlanParaPrueba(plan);
                  setNuevaPruebaForm({ nombre_prueba: "", unidad_medida: "" });
                  setModalAgregarPruebaVisible(true);
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="add-circle-outline" size={15} color={colors.primary} />
                <Text
                  style={[styles.btnAgregarPruebaText, { color: colors.primary }]}
                >
                  Agregar Prueba
                </Text>
              </TouchableOpacity>
            </View>

            {pruebas.length === 0 ? (
              <View style={styles.sinPruebasBox}>
                <Ionicons
                  name="clipboard-outline"
                  size={28}
                  color={colors.subtext}
                />
                <Text style={[styles.sinPruebasTxt, { color: colors.subtext }]}>
                  Este plan no tiene pruebas aún.
                </Text>
              </View>
            ) : (
              pruebas.map((p) => renderPrueba(plan, p))
            )}
          </View>
        )}
      </View>
    );
  };

  // ─── Estado de carga inicial ─────────────────────────────────────────────

  if (loadingAtletas) {
    return <FisicoSkeleton />;
  }

  // ─── Render principal ────────────────────────────────────────────────────

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
      >
        {/* ENCABEZADO */}
        <View style={styles.encabezadoRow}>
          <View>
            <Text style={[styles.moduloTitle, { color: colors.text }]}>
              Planes Físicos
            </Text>
            <Text style={[styles.moduloSubtitle, { color: colors.subtext }]}>
              {atletas.length} atleta{atletas.length !== 1 ? "s" : ""} en nómina
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.btnNuevoPlan,
              { backgroundColor: colors.primary },
            ]}
            onPress={() => {
              setPlanAEditar(null);
              setModalCrearPlanVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color="#ffffff" />
            <Text style={styles.btnNuevoPlanText}>Nuevo Plan</Text>
          </TouchableOpacity>
        </View>

        {/* SELECTOR DE ATLETA */}
        {renderSelectorAtleta()}

        {/* LISTA DE PLANES */}
        {atletaSeleccionado && (
          <>
            <View style={styles.planesHeaderRow}>
              <Text style={[styles.planesHeaderTitle, { color: colors.text }]}>
                Planes de {atletaSeleccionado.nombre}
              </Text>
              <Text style={[styles.planesHeaderCount, { color: colors.subtext }]}>
                {planes.length} plan{planes.length !== 1 ? "es" : ""}
              </Text>
            </View>

            {loadingPlanes ? (
              <View style={styles.loadingCenter}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : planes.length === 0 ? (
              <View
                style={[
                  styles.sinPlanesCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="barbell-outline"
                  size={36}
                  color={colors.subtext}
                />
                <Text style={[styles.sinPlanesTitle, { color: colors.text }]}>
                  Sin planes físicos
                </Text>
                <Text style={[styles.sinPlanesSub, { color: colors.subtext }]}>
                  Este atleta no tiene planes físicos registrados. Crea el primero
                  con el botón "Nuevo Plan".
                </Text>
              </View>
            ) : (
              planes.map((plan) => renderPlanCard(plan))
            )}
          </>
        )}

        {!atletaSeleccionado && atletas.length === 0 && (
          <View
            style={[
              styles.sinPlanesCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Ionicons name="people-outline" size={36} color={colors.subtext} />
            <Text style={[styles.sinPlanesTitle, { color: colors.text }]}>
              Sin atletas registrados
            </Text>
            <Text style={[styles.sinPlanesSub, { color: colors.subtext }]}>
              Aún no hay atletas en la nómina. Regístralos primero desde "Gestión
              → Atletas".
            </Text>
          </View>
        )}
      </ScrollView>

      {/* MODAL: SELECTOR DE ATLETA */}
      <Modal
        visible={modalSelectorVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalSelectorVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setModalSelectorVisible(false)}
        >
          <View
            style={[
              styles.selectorSheet,
              { backgroundColor: colors.card },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View
              style={[styles.sheetHandle, { backgroundColor: colors.border }]}
            />
            <Text style={[styles.sheetTitle, { color: colors.text }]}>
              Seleccionar Atleta
            </Text>

            <View
              style={[
                styles.searchInputWrapper,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name="search" size={16} color={colors.subtext} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Buscar por nombre o cédula..."
                placeholderTextColor={colors.subtext}
                value={searchAtletaQuery}
                onChangeText={setSearchAtletaQuery}
              />
              {searchAtletaQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchAtletaQuery("")}>
                  <Ionicons name="close-circle" size={16} color={colors.subtext} />
                </TouchableOpacity>
              )}
            </View>

            <FlatList
              data={atletasFiltrados}
              keyExtractor={(a) => String(a.id)}
              showsVerticalScrollIndicator={false}
              style={styles.atletaList}
              renderItem={({ item }) => {
                const isSelected = atletaSeleccionado?.id === item.id;
                return (
                  <TouchableOpacity
                    style={[
                      styles.atletaListItem,
                      {
                        backgroundColor: isSelected
                          ? colors.primarySoft
                          : colors.inputBg,
                        borderColor: isSelected
                          ? colors.primary
                          : colors.border,
                      },
                    ]}
                    onPress={() => cargarPlanes(item)}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[
                        styles.atletaListAvatar,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      {item.foto_perfil ? (
                        <Image
                          source={{ uri: resolverUrlFoto(item.foto_perfil) || "" }}
                          style={styles.atletaListAvatarImg}
                        />
                      ) : (
                        <Text
                          style={[
                            styles.atletaListAvatarInitials,
                            { color: colors.primary },
                          ]}
                        >
                          {item.nombre.charAt(0)}
                          {item.apellido.charAt(0)}
                        </Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.atletaListName, { color: colors.text }]}
                      >
                        {item.nombre} {item.apellido}
                      </Text>
                      {item.cedula ? (
                        <Text
                          style={[
                            styles.atletaListCi,
                            { color: colors.subtext },
                          ]}
                        >
                          CI: {item.cedula}
                        </Text>
                      ) : null}
                    </View>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text
                  style={[styles.emptyListTxt, { color: colors.subtext }]}
                >
                  No se encontraron atletas.
                </Text>
              }
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* MODAL: AGREGAR PRUEBA */}
      <Modal
        visible={modalAgregarPruebaVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalAgregarPruebaVisible(false)}
      >
        <View style={styles.modalBackdropCenter}>
          <View
            style={[
              styles.agregarPruebaCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.agregarPruebaHeader}>
              <Text
                style={[styles.agregarPruebaTitle, { color: colors.text }]}
              >
                Agregar Prueba
              </Text>
              <TouchableOpacity
                onPress={() => setModalAgregarPruebaVisible(false)}
              >
                <Ionicons name="close" size={22} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            {planParaPrueba ? (
              <Text
                style={[styles.agregarPruebaPlanName, { color: colors.subtext }]}
              >
                Plan: {planParaPrueba.nombre_plan}
              </Text>
            ) : null}

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Nombre de la prueba *
            </Text>
            <TextInput
              style={[
                styles.inputField,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Ej: Velocidad 40m, Cooper, Salto vertical..."
              placeholderTextColor={colors.subtext}
              value={nuevaPruebaForm.nombre_prueba}
              onChangeText={(t) =>
                setNuevaPruebaForm((prev) => ({ ...prev, nombre_prueba: t }))
              }
            />

            <Text style={[styles.inputLabel, { color: colors.text }]}>
              Unidad de medida (opcional)
            </Text>
            <TextInput
              style={[
                styles.inputField,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Ej: segundos, metros, repeticiones..."
              placeholderTextColor={colors.subtext}
              value={nuevaPruebaForm.unidad_medida || ""}
              onChangeText={(t) =>
                setNuevaPruebaForm((prev) => ({ ...prev, unidad_medida: t }))
              }
            />

            <View style={styles.agregarPruebaFooter}>
              <TouchableOpacity
                style={[
                  styles.footerBtnCancel,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setModalAgregarPruebaVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.footerBtnCancelText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.footerBtnConfirm,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleAgregarPrueba}
                disabled={guardandoPrueba}
                activeOpacity={0.85}
              >
                {guardandoPrueba ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.footerBtnConfirmText}>Agregar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: CREAR / EDITAR PLAN */}
      <CrearPlanFisicoModal
        visible={modalCrearPlanVisible}
        atletaId={atletaSeleccionado?.id ?? 0}
        atletaNombre={
          atletaSeleccionado
            ? `${atletaSeleccionado.nombre} ${atletaSeleccionado.apellido}`
            : ""
        }
        planAEditar={planAEditar}
        onClose={() => {
          setModalCrearPlanVisible(false);
          setPlanAEditar(null);
        }}
        onSuccess={async () => {
          setModalCrearPlanVisible(false);
          setPlanAEditar(null);
          if (atletaSeleccionado) await cargarPlanes(atletaSeleccionado, true);
        }}
      />

      {/* MODAL: REGISTRAR RESULTADO */}
      <RegistrarResultadoModal
        visible={modalResultadoVisible}
        planId={planParaResultado?.id ?? 0}
        prueba={pruebaSeleccionada}
        atletaId={atletaSeleccionado?.id ?? 0}
        onClose={() => {
          setModalResultadoVisible(false);
          setPruebaSeleccionada(null);
          setPlanParaResultado(null);
        }}
        onSuccess={async () => {
          setModalResultadoVisible(false);
          setPruebaSeleccionada(null);
          setPlanParaResultado(null);
          if (atletaSeleccionado) await cargarPlanes(atletaSeleccionado, true);
        }}
      />
    </>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Encabezado
  encabezadoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  moduloTitle: { fontSize: 20, fontWeight: "bold" },
  moduloSubtitle: { fontSize: 12, marginTop: 2 },
  btnNuevoPlan: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  btnNuevoPlanText: { color: "#ffffff", fontSize: 14, fontWeight: "600" },

  // Selector de atleta
  atletaSelectorBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  atletaAvatarSmall: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  atletaAvatarImg: { width: 38, height: 38, borderRadius: 19 },
  atletaAvatarInitials: { fontSize: 14, fontWeight: "700" },
  atletaSelectorLabel: { fontSize: 11, marginBottom: 1 },
  atletaSelectorName: { fontSize: 14, fontWeight: "600" },

  // Planes
  planesHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  planesHeaderTitle: { fontSize: 16, fontWeight: "bold" },
  planesHeaderCount: { fontSize: 12 },
  loadingCenter: {
    paddingVertical: 40,
    alignItems: "center",
  },

  // Tarjeta de plan
  planCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 14,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  planHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    gap: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
    flexWrap: "wrap",
  },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12 },
  planObjetivos: {
    fontSize: 12,
    lineHeight: 17,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },

  // Acciones del plan
  planActionsRow: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  planActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 5,
    borderRightWidth: 1,
  },
  planActionBtnText: { fontSize: 12, fontWeight: "600" },

  // Sección de pruebas
  pruebasSection: {
    borderTopWidth: 1,
    padding: 12,
    gap: 8,
  },
  pruebasSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  pruebasSectionTitle: { fontSize: 13, fontWeight: "700" },
  btnAgregarPrueba: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  btnAgregarPruebaText: { fontSize: 12, fontWeight: "600" },
  sinPruebasBox: { alignItems: "center", paddingVertical: 20, gap: 6 },
  sinPruebasTxt: { fontSize: 13 },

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
    marginBottom: 8,
  },
  pruebaIconBg: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  pruebaNombre: { fontSize: 13, fontWeight: "600" },
  pruebaUnidad: { fontSize: 11, marginTop: 1 },
  btnRegistrarResultado: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    gap: 3,
  },
  btnRegistrarText: { color: "#ffffff", fontSize: 11, fontWeight: "600" },
  btnEliminarPrueba: { padding: 5 },

  // Resultados
  resultadosContainer: { gap: 4 },
  resultadoRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 7,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  resultadoValor: { fontSize: 13, fontWeight: "700", minWidth: 70 },
  resultadoFecha: { fontSize: 11, flex: 1 },
  resultadoObs: { fontSize: 11, flex: 1 },
  sinResultadosTxt: { fontSize: 12, fontStyle: "italic" },

  // Estado vacío
  sinPlanesCard: {
    alignItems: "center",
    padding: 30,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    marginTop: 8,
  },
  sinPlanesTitle: { fontSize: 15, fontWeight: "bold", textAlign: "center" },
  sinPlanesSub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    maxWidth: 280,
  },

  // Modal selector
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "flex-end",
  },
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  selectorSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
    maxHeight: "75%",
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: "bold", marginBottom: 12 },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14 },
  atletaList: { maxHeight: 320 },
  atletaListItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
    gap: 10,
  },
  atletaListAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  atletaListAvatarImg: { width: 38, height: 38, borderRadius: 19 },
  atletaListAvatarInitials: { fontSize: 14, fontWeight: "700" },
  atletaListName: { fontSize: 13, fontWeight: "600" },
  atletaListCi: { fontSize: 11, marginTop: 1 },
  emptyListTxt: { textAlign: "center", paddingVertical: 20, fontSize: 13 },

  // Modal agregar prueba
  agregarPruebaCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  agregarPruebaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  agregarPruebaTitle: { fontSize: 17, fontWeight: "bold" },
  agregarPruebaPlanName: { fontSize: 12, marginBottom: 14 },
  inputLabel: { fontSize: 12, fontWeight: "600", marginBottom: 5, marginTop: 10 },
  inputField: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  agregarPruebaFooter: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
  footerBtnCancel: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  footerBtnCancelText: { fontSize: 14, fontWeight: "600" },
  footerBtnConfirm: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  footerBtnConfirmText: { color: "#ffffff", fontSize: 14, fontWeight: "bold" },
});
