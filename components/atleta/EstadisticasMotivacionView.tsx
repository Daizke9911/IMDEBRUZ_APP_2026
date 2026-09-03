import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MotivacionService } from "@/services/motivacion.service";
import { useTheme } from "@/context/ThemeContext";

interface RegistroHistorial {
  id?: number;
  nivel_id?: number;
  nivel_animo?: number;
  comentario?: string;
  comentarios?: string;
  created_at: string;
}

interface ResumenEstadisticas {
  racha?: number;
  total_reportes?: number;
  promedio?: number;
}

export default function EstadisticasMotivacionView() {
  const { colors, isDark } = useTheme();

  const [loading, setLoading] = useState(true);
  const [historial, setHistorial] = useState<RegistroHistorial[]>([]);
  const [resumen, setResumen] = useState<ResumenEstadisticas | null>(null);
  const [filtroHistorial, setFiltroHistorial] = useState<
    "todos" | "semana" | "mes"
  >("todos");
  const [modalVisible, setModalVisible] = useState(false);
  const confettiRef = useRef<any>(null);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      const personaId = await AsyncStorage.getItem("persona_id");
      const data = await MotivacionService.getEstadisticasAtleta({
        persona_id: personaId ? parseInt(personaId, 10) : undefined,
      });

      setHistorial(data.historial || []);
      setResumen(data.resumen || null);
    } catch (error: any) {
      const mensaje =
        error.response?.data?.message ||
        "No se pudo conectar con el servidor correctamente.";
      Alert.alert("Error", mensaje);
    } finally {
      setLoading(false);
    }
  };

  const obtenerEstiloAnimo = (nivel?: number) => {
    switch (nivel) {
      case 5:
        return {
          label: "Excelente",
          bg: isDark ? "#064e3b" : "#d1fae5",
          text: isDark ? "#6ee7b7" : "#065f46",
          barColor: "#10b981",
          emoji: "🤩",
          altura: "100%",
          valor: 100,
        };
      case 4:
        return {
          label: "Muy Bien",
          bg: isDark ? "#065f46" : "#a7f3d0",
          text: isDark ? "#a7f3d0" : "#047857",
          barColor: "#059669",
          emoji: "🙂",
          altura: "80%",
          valor: 85,
        };
      case 3:
        return {
          label: "Bien",
          bg: isDark ? colors.primarySoft : "#dbeafe",
          text: isDark ? "#93c5fd" : "#1e40af",
          barColor: colors.primary,
          emoji: "😐",
          altura: "60%",
          valor: 60,
        };
      case 2:
        return {
          label: "Regular",
          bg: isDark ? "#431407" : "#fed7aa",
          text: isDark ? "#fdba74" : "#c2410c",
          barColor: "#ea580c",
          emoji: "😕",
          altura: "40%",
          valor: 40,
        };
      case 1:
        return {
          label: "Mal",
          bg: isDark ? "#450a0a" : "#fecaca",
          text: isDark ? "#fca5a5" : "#b91c1c",
          barColor: "#dc2626",
          emoji: "😢",
          altura: "25%",
          valor: 20,
        };
      default:
        return {
          label: "Sin registro",
          bg: colors.inputBg,
          text: colors.subtext,
          barColor: colors.border,
          emoji: "❓",
          altura: "20%",
          valor: 0,
        };
    }
  };

  const formatearFechaCorta = (fechaString?: string) => {
    if (!fechaString) return "";
    const fecha = new Date(fechaString);
    const dia = fecha.getDate().toString().padStart(2, "0");
    const mes = (fecha.getMonth() + 1).toString().padStart(2, "0");
    return `${dia}/${mes}`;
  };

  const calcularRacha = (listaHistorial: RegistroHistorial[]) => {
    if (!listaHistorial || listaHistorial.length === 0) return 0;
    if (resumen && typeof resumen.racha === "number") return resumen.racha;

    let racha = 0;
    let fechaAnterior: Date | null = null;
    const ordenados = [...listaHistorial].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

    for (let i = 0; i < ordenados.length; i++) {
      if (i === 0) {
        racha = 1;
        fechaAnterior = new Date(ordenados[i].created_at);
      } else {
        const actual = new Date(ordenados[i].created_at);
        const diferenciaDias = Math.round(
          ((fechaAnterior?.getTime() || 0) - actual.getTime()) /
            (1000 * 60 * 60 * 24),
        );
        if (diferenciaDias === 1) {
          racha++;
          fechaAnterior = actual;
        } else if (diferenciaDias === 0) {
          continue;
        } else {
          break;
        }
      }
    }
    return racha;
  };

  const calcularComparativaSemanal = () => {
    if (!historial || historial.length === 0) {
      return { diferencia: 0, subio: true, sinDatos: true };
    }
    const ahora = new Date();
    const inicioSemanaActual = new Date(ahora);
    inicioSemanaActual.setDate(ahora.getDate() - ahora.getDay());
    inicioSemanaActual.setHours(0, 0, 0, 0);

    const inicioSemanaAnterior = new Date(inicioSemanaActual);
    inicioSemanaAnterior.setDate(inicioSemanaAnterior.getDate() - 7);
    const finSemanaAnterior = new Date(inicioSemanaActual);

    const registrosSemanaActual = historial.filter(
      (item) => new Date(item.created_at) >= inicioSemanaActual,
    );
    const registrosSemanaAnterior = historial.filter(
      (item) =>
        new Date(item.created_at) >= inicioSemanaAnterior &&
        new Date(item.created_at) < finSemanaAnterior,
    );

    const calcularPromedio = (lista: RegistroHistorial[]) => {
      if (lista.length === 0) return 0;
      const suma = lista.reduce((acc, item) => {
        const nivel = item.nivel_id || item.nivel_animo || 3;
        return acc + obtenerEstiloAnimo(nivel).valor;
      }, 0);
      return Math.round(suma / lista.length);
    };

    const promActual = calcularPromedio(registrosSemanaActual);
    const promAnterior = calcularPromedio(registrosSemanaAnterior);

    if (registrosSemanaAnterior.length === 0) {
      return { diferencia: 0, subio: true, sinDatos: true };
    }

    const diferencia = promActual - promAnterior;
    return {
      diferencia: Math.abs(diferencia),
      subio: diferencia >= 0,
      sinDatos: false,
    };
  };

  const obtenerHistorialFiltrado = () => {
    if (!historial) return [];
    const ahora = new Date();
    if (filtroHistorial === "semana") {
      const inicioSemana = new Date(ahora);
      inicioSemana.setDate(ahora.getDate() - 7);
      return historial.filter(
        (item) => new Date(item.created_at) >= inicioSemana,
      );
    } else if (filtroHistorial === "mes") {
      const mesActual = ahora.getMonth();
      const anioActual = ahora.getFullYear();
      return historial.filter((item) => {
        const fecha = new Date(item.created_at);
        return (
          fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual
        );
      });
    }
    return historial;
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const ultimosReportes = [...historial].slice(0, 7).reverse();
  const rachaDias = calcularRacha(historial);
  const promedioRendimiento =
    ultimosReportes.length > 0
      ? Math.round(
          ultimosReportes.reduce((acc, item) => {
            const nivel = item.nivel_id || item.nivel_animo || 3;
            return acc + obtenerEstiloAnimo(nivel).valor;
          }, 0) / ultimosReportes.length,
        )
      : 0;

  const comparativa = calcularComparativaSemanal();
  const historialFiltrado = obtenerHistorialFiltrado();

  return (
    <View style={styles.wrapper}>
      <ConfettiCannon
        ref={confettiRef}
        count={150}
        origin={{ x: 180, y: -10 }}
        autoStart={false}
        fadeOut={true}
      />

      {/* BALANCE DE ENERGÍA */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Balance de Energía Diario
          </Text>
          <View
            style={[
              styles.badgeReportes,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[styles.textoBadgeReportes, { color: colors.primary }]}
            >
              ÚLTIMOS {ultimosReportes.length} REPORTES
            </Text>
          </View>
        </View>

        {ultimosReportes.length === 0 ? (
          <Text style={[styles.emptyTextGrafica, { color: colors.subtext }]}>
            No hay suficientes datos registrados.
          </Text>
        ) : (
          <View
            style={[
              styles.graficaContenedor,
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={styles.ejeY}>
              <Text style={styles.emojiEje}>🤩</Text>
              <Text style={styles.emojiEje}>🙂</Text>
              <Text style={styles.emojiEje}>😐</Text>
              <Text style={styles.emojiEje}>😕</Text>
              <Text style={styles.emojiEje}>😢</Text>
            </View>

            <View style={styles.columnasContenedor}>
              {ultimosReportes.map((item, index) => {
                const nivel = item.nivel_id || item.nivel_animo || 3;
                const estilo = obtenerEstiloAnimo(nivel);
                return (
                  <View key={index} style={styles.columnaGrupo}>
                    <View
                      style={[
                        styles.barraTrack,
                        { backgroundColor: colors.inputBg },
                      ]}
                    >
                      <View
                        style={[
                          styles.barraVertical,
                          {
                            height: estilo.altura as any,
                            backgroundColor: estilo.barColor,
                          },
                        ]}
                      />
                    </View>
                    <Text
                      style={[styles.etiquetaFecha, { color: colors.subtext }]}
                    >
                      {formatearFechaCorta(item.created_at)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {!comparativa.sinDatos && (
          <View style={styles.comparativaContainer}>
            <Text
              style={[styles.comparativaTextoLabel, { color: colors.subtext }]}
            >
              Vs. semana pasada:
            </Text>
            <View
              style={[
                styles.comparativaBadge,
                {
                  backgroundColor: comparativa.subio
                    ? isDark
                      ? "#064e3b"
                      : "#d1fae5"
                    : isDark
                      ? "#450a0a"
                      : "#fecaca",
                },
              ]}
            >
              <Text
                style={[
                  styles.comparativaBadgeText,
                  {
                    color: comparativa.subio
                      ? isDark
                        ? "#6ee7b7"
                        : "#065f46"
                      : isDark
                        ? "#fca5a5"
                        : "#b91c1c",
                  },
                ]}
              >
                {comparativa.subio ? "↑" : "↓"} {comparativa.diferencia}%
              </Text>
            </View>
          </View>
        )}

        {/* MÉTRICAS DE RACHA Y PROMEDIO */}
        <View style={styles.resumenDobleContainer}>
          <View
            style={[
              styles.tarjetaResumenMitad,
              { backgroundColor: colors.inputBg, borderColor: colors.border },
            ]}
          >
            <View>
              <Text style={[styles.textoResumenTitulo, { color: colors.text }]}>
                Rendimiento
              </Text>
              <Text style={[styles.textoResumenSub, { color: colors.subtext }]}>
                Promedio general
              </Text>
            </View>
            <Text style={[styles.textoDatoAzul, { color: colors.primary }]}>
              {promedioRendimiento}%
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (rachaDias >= 10) setModalVisible(true);
              else
                Alert.alert(
                  "Racha Actual",
                  `Llevas ${rachaDias} días seguidos registrando tu estado.`,
                );
            }}
            style={[
              styles.tarjetaResumenMitad,
              { backgroundColor: colors.inputBg, borderColor: colors.border },
              rachaDias >= 10 && styles.tarjetaRachaEspecial,
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.textoResumenTitulo, { color: colors.text }]}>
                {rachaDias >= 10 ? "🏆 Logro" : "Racha actual"}
              </Text>
              <Text
                style={[styles.textoResumenSub, { color: colors.subtext }]}
                numberOfLines={1}
              >
                {rachaDias >= 10 ? "Constancia de Acero" : "Días seguidos"}
              </Text>
            </View>
            <Text style={styles.textoDatoNaranja}>🔥 {rachaDias} d</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* HISTORIAL DETALLADO */}
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Historial Reciente
        </Text>
        <View
          style={[
            styles.filtroContainer,
            { backgroundColor: colors.inputBg, borderColor: colors.border },
          ]}
        >
          {(["todos", "semana", "mes"] as const).map((tipo) => (
            <TouchableOpacity
              key={tipo}
              style={[
                styles.filtroBoton,
                filtroHistorial === tipo && [
                  styles.filtroBotonActivo,
                  { backgroundColor: colors.card },
                ],
              ]}
              onPress={() => setFiltroHistorial(tipo)}
            >
              <Text
                style={[
                  styles.filtroTexto,
                  { color: colors.subtext },
                  filtroHistorial === tipo && {
                    color: colors.primary,
                    fontWeight: "bold",
                  },
                ]}
              >
                {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {historialFiltrado.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          No hay registros para este período.
        </Text>
      ) : (
        historialFiltrado.map((item, index) => {
          const nivel = item.nivel_id || item.nivel_animo || 3;
          const estilo = obtenerEstiloAnimo(nivel);
          return (
            <View
              key={index}
              style={[
                styles.historyItem,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={{ flex: 1, marginRight: 10 }}>
                <View style={styles.headerItemRow}>
                  <Text
                    style={[styles.itemAnimoTitulo, { color: colors.text }]}
                  >
                    Nivel de Energía
                  </Text>
                  <View
                    style={[styles.statusBadge, { backgroundColor: estilo.bg }]}
                  >
                    <Text style={[styles.statusText, { color: estilo.text }]}>
                      {estilo.label}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.barraVaciaMini,
                    { backgroundColor: colors.inputBg },
                  ]}
                >
                  <View
                    style={[
                      styles.barraLlenaMini,
                      {
                        width: `${estilo.valor}%` as any,
                        backgroundColor: estilo.barColor,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[styles.porcentajeTexto, { color: colors.subtext }]}
                >
                  {estilo.valor}%
                </Text>
                <Text
                  style={[styles.itemComentario, { color: colors.subtext }]}
                >
                  {item.comentario || item.comentarios || "Sin comentarios"}
                </Text>
              </View>
              <Text style={[styles.itemFecha, { color: colors.subtext }]}>
                {item.created_at
                  ? new Date(item.created_at).toLocaleDateString()
                  : ""}
              </Text>
            </View>
          );
        })
      )}

      {/* MODAL PREMIO */}
      <Modal animationType="fade" transparent={true} visible={modalVisible}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContentCard,
              { backgroundColor: colors.card, borderColor: colors.primary },
            ]}
          >
            <Text style={styles.modalTitle}>¡Felicidades!</Text>
            <Text style={{ fontSize: 60, marginVertical: 10 }}>🎁</Text>
            <Text style={[styles.modalSubtitle, { color: colors.text }]}>
              ¡Alcanzaste 10 días seguidos de racha! Tu constancia de acero te
              hace imparable.
            </Text>
            <TouchableOpacity
              style={[
                styles.modalButton,
                {
                  backgroundColor: colors.primary,
                  shadowColor: colors.primary,
                },
              ]}
              onPress={() => {
                if (confettiRef.current) confettiRef.current.start();
                setModalVisible(false);
              }}
            >
              <Text style={styles.modalButtonText}>¡Reclamar Recompensa!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: "100%", gap: 14 },
  loaderContainer: { padding: 40, alignItems: "center" },
  card: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: "700" },
  badgeReportes: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  textoBadgeReportes: { fontSize: 10, fontWeight: "bold" },
  graficaContenedor: {
    flexDirection: "row",
    height: 160,
    alignItems: "flex-end",
    borderBottomWidth: 1,
    paddingBottom: 5,
  },
  ejeY: {
    justifyContent: "space-between",
    height: "100%",
    paddingRight: 8,
    paddingBottom: 16,
  },
  emojiEje: { fontSize: 12 },
  columnasContenedor: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: "100%",
    paddingBottom: 4,
  },
  columnaGrupo: {
    alignItems: "center",
    flex: 1,
    height: "100%",
    justifyContent: "flex-end",
  },
  barraTrack: {
    width: 14,
    height: "85%",
    justifyContent: "flex-end",
    alignItems: "center",
    borderRadius: 6,
    overflow: "hidden",
  },
  barraVertical: {
    width: "100%",
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  etiquetaFecha: {
    fontSize: 9,
    marginTop: 4,
    fontWeight: "600",
  },
  comparativaContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 10,
    gap: 6,
  },
  comparativaTextoLabel: { fontSize: 11 },
  comparativaBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  comparativaBadgeText: { fontSize: 11, fontWeight: "bold" },
  resumenDobleContainer: { flexDirection: "row", gap: 8, marginTop: 12 },
  tarjetaResumenMitad: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
  },
  tarjetaRachaEspecial: { borderColor: "#f59e0b", borderWidth: 1.5 },
  textoResumenTitulo: { fontSize: 12, fontWeight: "bold" },
  textoResumenSub: { fontSize: 10 },
  textoDatoAzul: { fontSize: 14, fontWeight: "bold" },
  textoDatoNaranja: { fontSize: 13, fontWeight: "bold", color: "#ea580c" },
  emptyTextGrafica: {
    textAlign: "center",
    marginVertical: 20,
    fontSize: 12,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  sectionTitle: { fontSize: 15, fontWeight: "bold" },
  filtroContainer: {
    flexDirection: "row",
    borderRadius: 8,
    borderWidth: 1,
    padding: 2,
  },
  filtroBoton: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  filtroBotonActivo: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filtroTexto: { fontSize: 10, fontWeight: "600" },
  emptyText: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 12,
  },
  historyItem: {
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  headerItemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemAnimoTitulo: { fontSize: 13, fontWeight: "bold" },
  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: "bold" },
  barraVaciaMini: {
    height: 6,
    borderRadius: 3,
    width: "100%",
    marginVertical: 4,
    overflow: "hidden",
  },
  barraLlenaMini: { height: "100%", borderRadius: 3 },
  porcentajeTexto: { fontSize: 10, fontWeight: "600" },
  itemComentario: { fontSize: 12, marginTop: 2 },
  itemFecha: { fontSize: 10 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContentCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    width: "85%",
    borderWidth: 2,
  },
  modalTitle: { fontSize: 22, fontWeight: "bold", color: "#eab308" },
  modalSubtitle: {
    fontSize: 13,
    textAlign: "center",
    marginVertical: 14,
    lineHeight: 18,
  },
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  modalButtonText: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
});
