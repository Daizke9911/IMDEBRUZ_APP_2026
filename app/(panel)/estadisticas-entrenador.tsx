import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router"; // 1. Importamos para recibir los parámetros del atleta
import { MotivacionService } from "@/services/motivacion.service";
import { useTheme } from "@/context/ThemeContext";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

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

export default function EstadisticasAtletaEntrenadorScreen() {
  const { colors, isDark } = useTheme();
  
  // 2. Recibimos el ID y el nombre del atleta que seleccionó el entrenador desde su lista
  const { atletaId, atletaNombre } = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [historial, setHistorial] = useState<RegistroHistorial[]>([]);
  const [resumen, setResumen] = useState<ResumenEstadisticas | null>(null);

  // Filtro del historial ('todos', 'semana', 'mes')
  const [filtroHistorial, setFiltroHistorial] = useState<
    "todos" | "semana" | "mes"
  >("todos");

  // Control de modal de recompensa
  const [modalVisible, setModalVisible] = useState(false);
  const confettiRef = useRef<any>(null);

  useEffect(() => {
    if (atletaId) {
      cargarEstadisticasAtleta();
    }
  }, [atletaId]);

  const cargarEstadisticasAtleta = async () => {
    try {
      setLoading(true);
      // 3. Consultamos usando el ID del atleta seleccionado por el entrenador
      const data = await MotivacionService.getEstadisticasAtleta({
        persona_id: Number(atletaId),
      });

      setHistorial(data.historial || []);
      setResumen(data.resumen || null);
    } catch (error: any) {
      console.error("Error al cargar estadísticas del atleta:", error);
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
    if (resumen && typeof resumen.racha === "number") {
      return resumen.racha;
    }
    return 0;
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

    const registrosSemanaActual = historial.filter((item) => {
      const fecha = new Date(item.created_at);
      return fecha >= inicioSemanaActual;
    });

    const registrosSemanaAnterior = historial.filter((item) => {
      const fecha = new Date(item.created_at);
      return fecha >= inicioSemanaAnterior && fecha < finSemanaAnterior;
    });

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
      <LinearGradient
        colors={colors.screenGradient}
        style={styles.loaderContainer}
      >
        <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />
        <ActivityIndicator size="large" color={colors.primary} />
      </LinearGradient>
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
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Encabezado personalizado para el Entrenador */}
        <Text style={[styles.title, { color: colors.text }]}>
          Progreso de {atletaNombre || "Atleta"}
        </Text>
        <Text style={[styles.subtitle, { color: colors.subtext }]}>
          Monitoreo de estado de ánimo y energía en tiempo real
        </Text>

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
              El atleta aún no tiene suficientes registros.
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
                  const fechaCorta = formatearFechaCorta(item.created_at);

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
                        style={[
                          styles.etiquetaFecha,
                          { color: colors.subtext },
                        ]}
                      >
                        {fechaCorta}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          <View style={styles.resumenDobleContainer}>
            <View
              style={[
                styles.tarjetaResumenMitad,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View>
                <Text
                  style={[styles.textoResumenTitulo, { color: colors.text }]}
                >
                  Rendimiento
                </Text>
                <Text
                  style={[styles.textoResumenSub, { color: colors.subtext }]}
                >
                  Promedio general
                </Text>
              </View>
              <Text style={[styles.textoDatoAzul, { color: colors.primary }]}>
                {promedioRendimiento}%
              </Text>
            </View>

            <View
              style={[
                styles.tarjetaResumenMitad,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.textoResumenTitulo, { color: colors.text }]}
                >
                  Racha actual
                </Text>
                <Text
                  style={[styles.textoResumenSub, { color: colors.subtext }]}
                  numberOfLines={1}
                >
                  Días seguidos
                </Text>
              </View>
              <Text style={styles.textoDatoNaranja}>
                🔥 {rachaDias} días
              </Text>
            </View>
          </View>
        </View>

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
            <TouchableOpacity
              style={[
                styles.filtroBoton,
                filtroHistorial === "todos" && [
                  styles.filtroBotonActivo,
                  { backgroundColor: colors.card },
                ],
              ]}
              onPress={() => setFiltroHistorial("todos")}
            >
              <Text
                style={[
                  styles.filtroTexto,
                  { color: colors.subtext },
                  filtroHistorial === "todos" && {
                    color: colors.primary,
                    fontWeight: "bold",
                  },
                ]}
              >
                Todos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filtroBoton,
                filtroHistorial === "semana" && [
                  styles.filtroBotonActivo,
                  { backgroundColor: colors.card },
                ],
              ]}
              onPress={() => setFiltroHistorial("semana")}
            >
              <Text
                style={[
                  styles.filtroTexto,
                  { color: colors.subtext },
                  filtroHistorial === "semana" && {
                    color: colors.primary,
                    fontWeight: "bold",
                  },
                ]}
              >
                Semana
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filtroBoton,
                filtroHistorial === "mes" && [
                  styles.filtroBotonActivo,
                  { backgroundColor: colors.card },
                ],
              ]}
              onPress={() => setFiltroHistorial("mes")}
            >
              <Text
                style={[
                  styles.filtroTexto,
                  { color: colors.subtext },
                  filtroHistorial === "mes" && {
                    color: colors.primary,
                    fontWeight: "bold",
                  },
                ]}
              >
                Mes
              </Text>
            </TouchableOpacity>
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
            const porcentaje = `${estilo.valor}%`;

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
                      style={[
                        styles.statusBadge,
                        { backgroundColor: estilo.bg },
                      ]}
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
                          width: porcentaje as any,
                          backgroundColor: estilo.barColor,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[styles.porcentajeTexto, { color: colors.subtext }]}
                  >
                    {porcentaje}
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
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 95,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 16,
    marginTop: 2,
  },
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  badgeReportes: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  textoBadgeReportes: {
    fontSize: 10,
    fontWeight: "bold",
  },
  graficaContenedor: {
    flexDirection: "row",
    height: 180,
    alignItems: "flex-end",
    borderBottomWidth: 1,
    paddingBottom: 5,
    marginTop: 10,
  },
  ejeY: {
    justifyContent: "space-between",
    height: "100%",
    paddingRight: 8,
    paddingBottom: 20,
  },
  emojiEje: {
    fontSize: 14,
  },
  columnasContenedor: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: "100%",
    paddingBottom: 5,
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
    borderRadius: 8,
    overflow: "hidden",
  },
  barraVertical: {
    width: "100%",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  etiquetaFecha: {
    fontSize: 10,
    marginTop: 6,
    fontWeight: "600",
  },
  resumenDobleContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },
  tarjetaResumenMitad: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
  },
  textoResumenTitulo: {
    fontSize: 12,
    fontWeight: "bold",
  },
  textoResumenSub: {
    fontSize: 10,
    marginTop: 1,
  },
  textoDatoAzul: {
    fontSize: 14,
    fontWeight: "bold",
  },
  textoDatoNaranja: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#ea580c",
  },
  emptyTextGrafica: {
    textAlign: "center",
    marginVertical: 30,
    fontSize: 12,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  filtroContainer: {
    flexDirection: "row",
    borderRadius: 8,
    borderWidth: 1,
    padding: 2,
  },
  filtroBoton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  filtroBotonActivo: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filtroTexto: {
    fontSize: 11,
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 12,
  },
  historyItem: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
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
    marginBottom: 6,
  },
  itemAnimoTitulo: {
    fontSize: 13.5,
    fontWeight: "bold",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  barraVaciaMini: {
    height: 7,
    borderRadius: 4,
    width: "100%",
    overflow: "hidden",
    marginVertical: 4,
  },
  barraLlenaMini: {
    height: "100%",
    borderRadius: 4,
  },
  porcentajeTexto: {
    fontSize: 10.5,
    fontWeight: "600",
    marginBottom: 4,
  },
  itemComentario: {
    fontSize: 12.5,
    marginTop: 2,
  },
  itemFecha: {
    fontSize: 11,
    fontWeight: "500",
  },
});