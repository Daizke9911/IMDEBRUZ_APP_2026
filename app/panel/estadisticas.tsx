import AsyncStorage from "@react-native-async-storage/async-storage";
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
import { API_ENDPOINTS } from "../../constants/api";

export default function EstadisticasAtletaScreen() {
  const [loading, setLoading] = useState(true);
  const [historial, setHistorial] = useState([]);
  const [resumen, setResumen] = useState(null);

  // Estado para controlar el filtro del historial ('todos', 'semana', 'mes')
  const [filtroHistorial, setFiltroHistorial] = useState("todos");

  // Estado para controlar la visibilidad del modal de regalo
  const [modalVisible, setModalVisible] = useState(false);

  const confettiRef = useRef(null);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      const personaId = (await AsyncStorage.getItem("persona_id")) || 1;

      const response = await fetch(
        `${API_ENDPOINTS.MOTIVACION_ESTADISTICAS}?persona_id=${personaId}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const textoRespuesta = await response.text();

      try {
        const data = JSON.parse(textoRespuesta);
        if (response.ok) {
          setHistorial(data.historial || []);
          setResumen(data.resumen || null);
        } else {
          console.error("Error del servidor:", data);
        }
      } catch (e) {
        console.error(
          "El servidor devolvió HTML en vez de JSON:",
          textoRespuesta,
        );
        Alert.alert(
          "Error",
          "No se pudo conectar con el servidor correctamente.",
        );
      }
    } catch (error) {
      console.error("Error de red al cargar estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  const obtenerEstiloAnimo = (nivel) => {
    switch (nivel) {
      case 5:
        return {
          label: "Excelente",
          bg: "#d1fae5",
          text: "#065f46",
          barColor: "#10b981",
          emoji: "🤩",
          altura: "100%",
          valor: 100,
        };
      case 4:
        return {
          label: "Muy Bien",
          bg: "#a7f3d0",
          text: "#047857",
          barColor: "#059669",
          emoji: "🙂",
          altura: "80%",
          valor: 85,
        };
      case 3:
        return {
          label: "Bien",
          bg: "#dbeafe",
          text: "#1e40af",
          barColor: "#3b82f6",
          emoji: "😐",
          altura: "60%",
          valor: 60,
        };
      case 2:
        return {
          label: "Regular",
          bg: "#fed7aa",
          text: "#c2410c",
          barColor: "#ea580c",
          emoji: "😕",
          altura: "40%",
          valor: 40,
        };
      case 1:
        return {
          label: "Mal",
          bg: "#fecaca",
          text: "#b91c1c",
          barColor: "#dc2626",
          emoji: "😢",
          altura: "25%",
          valor: 20,
        };
      default:
        return {
          label: "Sin registro",
          bg: "#f1f5f9",
          text: "#64748b",
          barColor: "#94a3b8",
          emoji: "❓",
          altura: "20%",
          valor: 0,
        };
    }
  };

  const formatearFechaCorta = (fechaString) => {
    if (!fechaString) return "";
    const fecha = new Date(fechaString);
    const dia = fecha.getDate().toString().padStart(2, "0");
    const mes = (fecha.getMonth() + 1).toString().padStart(2, "0");
    return `${dia}/${mes}`;
  };

  const calcularRacha = (listaHistorial) => {
    if (!listaHistorial || listaHistorial.length === 0) return 0;

    if (resumen && typeof resumen.racha === "number") {
      return resumen.racha;
    }

    let racha = 0;
    let fechaAnterior = null;

    const ordenados = [...listaHistorial].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at),
    );

    for (let i = 0; i < ordenados.length; i++) {
      if (i === 0) {
        racha = 1;
        fechaAnterior = new Date(ordenados[i].created_at);
      } else {
        const actual = new Date(ordenados[i].created_at);
        const diferenciaDias = Math.round(
          (fechaAnterior - actual) / (1000 * 60 * 60 * 24),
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

  // --- Lógica de Comparativa Semanal (Semana Actual vs Semana Anterior) ---
  const calcularComparativaSemanal = () => {
    if (!historial || historial.length === 0)
      return { diferencia: 0, subio: true };

    const ahora = new Date();
    const inicioSemanaActual = new Date(ahora);
    inicioSemanaActual.setDate(ahora.getDate() - ahora.getDay()); // Domingo o inicio de semana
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

    const calcularPromedio = (lista) => {
      if (lista.length === 0) return 0;
      const suma = lista.reduce((acc, item) => {
        const nivel = item.nivel_id || item.nivel_animo || 3;
        return acc + obtenerEstiloAnimo(nivel).valor;
      }, 0);
      return Math.round(suma / lista.length);
    };

    const promActual = calcularPromedio(registrosSemanaActual);
    const promAnterior = calcularPromedio(registrosSemanaAnterior);

    // Si no hay registros la semana pasada, usamos el general o 0 de diferencia
    if (registrosSemanaAnterior.length === 0)
      return { diferencia: 0, subio: true, sinDatos: true };

    const diferencia = promActual - promAnterior;
    return {
      diferencia: Math.abs(diferencia),
      subio: diferencia >= 0,
      sinDatos: false,
    };
  };

  // --- Lógica de Filtrado del Historial ---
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
    return historial; // 'todos'
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  const ultimosReportes = [...historial].slice(0, 7).reverse();
  const MODO_PRUEBA_10_DIAS = false;
  const rachaDias = MODO_PRUEBA_10_DIAS ? 10 : calcularRacha(historial);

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

  const handlePresionarRacha = () => {
    if (rachaDias >= 10) {
      setModalVisible(true);
    } else {
      Alert.alert(
        "Racha actual",
        `Llevas ${rachaDias} días seguidos registrando tu energía. ¡Te faltan pocos para la gran recompensa de los 10 días!`,
      );
    }
  };

  const handleTocarRegalo = () => {
    if (confettiRef.current) {
      confettiRef.current.start();
    }
    setModalVisible(false);
    Alert.alert(
      "🎉 ¡Premio Desbloqueado!",
      "Has abierto tu regalo con éxito. ¡Gracias por mantener tu constancia de acero!",
    );
  };

  const historialFiltrado = obtenerHistorialFiltrado();

  return (
    <ScrollView style={styles.container}>
      <ConfettiCannon
        ref={confettiRef}
        count={200}
        origin={{ x: 200, y: -10 }}
        autoStart={false}
        fadeOut={true}
      />

      <Text style={styles.title}>Mi Rendimiento</Text>
      <Text style={styles.subtitle}>
        Historial de tus estados de ánimo y energía
      </Text>

      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>Balance de Energía Diario</Text>
          <View style={styles.badgeReportes}>
            <Text style={styles.textoBadgeReportes}>
              ÚLTIMOS {ultimosReportes.length} REPORTES
            </Text>
          </View>
        </View>

        {ultimosReportes.length === 0 ? (
          <Text style={styles.emptyTextGrafica}>
            No hay suficientes datos para la gráfica.
          </Text>
        ) : (
          <View style={styles.graficaContenedor}>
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
                    <View style={styles.barraTrack}>
                      <View
                        style={[
                          styles.barraVertical,
                          {
                            height: estilo.altura,
                            backgroundColor: estilo.barColor,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.etiquetaFecha}>{fechaCorta}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* --- Indicador de Comparativa Rápida (Semana actual vs Anterior) --- */}
        {!comparativa.sinDatos && (
          <View style={styles.comparativaContainer}>
            <Text style={styles.comparativaTextoLabel}>Vs. semana pasada:</Text>
            <View
              style={[
                styles.comparativaBadge,
                { backgroundColor: comparativa.subio ? "#d1fae5" : "#fecaca" },
              ]}
            >
              <Text
                style={[
                  styles.comparativaBadgeText,
                  { color: comparativa.subio ? "#065f46" : "#b91c1c" },
                ]}
              >
                {comparativa.subio ? "↑" : "↓"} {comparativa.diferencia}%
              </Text>
            </View>
          </View>
        )}

        <View style={styles.resumenDobleContainer}>
          <View style={styles.tarjetaResumenMitad}>
            <View>
              <Text style={styles.textoResumenTitulo}>Rendimiento</Text>
              <Text style={styles.textoResumenSub}>Promedio general</Text>
            </View>
            <Text style={styles.textoDatoAzul}>{promedioRendimiento}%</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handlePresionarRacha}
            style={[
              styles.tarjetaResumenMitad,
              rachaDias >= 10 && styles.tarjetaRachaEspecial,
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.textoResumenTitulo}>
                {rachaDias >= 10 ? "🏆 Logro" : "Racha actual"}
              </Text>
              <Text style={styles.textoResumenSub} numberOfLines={1}>
                {rachaDias >= 10 ? "Constancia de Acero" : "Días seguidos"}
              </Text>
            </View>
            <Text style={styles.textoDatoNaranja}>
              {rachaDias >= 10
                ? `🌟 ${rachaDias} días`
                : `🔥 ${rachaDias} días`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentCard}>
            <Text style={styles.modalTitle}>¡Felicidades!</Text>
            <Text style={styles.modalGiftEmoji}>🎁</Text>
            <Text style={styles.modalSubtitle}>
              Has alcanzado los 10 días de racha continua. Tu constancia de
              acero es inspiradora. ¡Sigue así!
            </Text>

            <TouchableOpacity
              style={styles.modalButton}
              activeOpacity={0.8}
              onPress={handleTocarRegalo}
            >
              <Text style={styles.modalButtonText}>Toca! Toca!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* --- Encabezado y Selector de Filtros para el Historial --- */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Historial Reciente</Text>
        <View style={styles.filtroContainer}>
          <TouchableOpacity
            style={[
              styles.filtroBoton,
              filtroHistorial === "todos" && styles.filtroBotonActivo,
            ]}
            onPress={() => setFiltroHistorial("todos")}
          >
            <Text
              style={[
                styles.filtroTexto,
                filtroHistorial === "todos" && styles.filtroTextoActivo,
              ]}
            >
              Todos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filtroBoton,
              filtroHistorial === "semana" && styles.filtroBotonActivo,
            ]}
            onPress={() => setFiltroHistorial("semana")}
          >
            <Text
              style={[
                styles.filtroTexto,
                filtroHistorial === "semana" && styles.filtroTextoActivo,
              ]}
            >
              Semana
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filtroBoton,
              filtroHistorial === "mes" && styles.filtroBotonActivo,
            ]}
            onPress={() => setFiltroHistorial("mes")}
          >
            <Text
              style={[
                styles.filtroTexto,
                filtroHistorial === "mes" && styles.filtroTextoActivo,
              ]}
            >
              Mes
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {historialFiltrado.length === 0 ? (
        <Text style={styles.emptyText}>
          No hay registros para este período.
        </Text>
      ) : (
        historialFiltrado.map((item, index) => {
          const nivel = item.nivel_id || item.nivel_animo || 3;
          const estilo = obtenerEstiloAnimo(nivel);
          const porcentaje = `${estilo.valor}%`;

          return (
            <View key={index} style={styles.historyItem}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <View style={styles.headerItemRow}>
                  <Text style={styles.itemAnimoTitulo}>Nivel de Energía</Text>
                  <View
                    style={[styles.statusBadge, { backgroundColor: estilo.bg }]}
                  >
                    <Text style={[styles.statusText, { color: estilo.text }]}>
                      {estilo.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.barraVaciaMini}>
                  <View
                    style={[
                      styles.barraLlenaMini,
                      { width: porcentaje, backgroundColor: estilo.barColor },
                    ]}
                  />
                </View>
                <Text style={styles.porcentajeTexto}>{porcentaje}</Text>

                <Text style={styles.itemComentario}>
                  {item.comentario || item.comentarios || "Sin comentarios"}
                </Text>
              </View>
              <Text style={styles.itemFecha}>
                {item.created_at
                  ? new Date(item.created_at).toLocaleDateString()
                  : ""}
              </Text>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 16,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e293b",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
  },
  badgeReportes: {
    backgroundColor: "#fffbeb",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fef3c7",
  },
  textoBadgeReportes: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#d97706",
  },
  graficaContenedor: {
    flexDirection: "row",
    height: 180,
    alignItems: "flex-end",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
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
  },
  barraVertical: {
    width: "100%",
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  etiquetaFecha: {
    fontSize: 10,
    color: "#64748b",
    marginTop: 6,
    fontWeight: "500",
  },
  comparativaContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 10,
    gap: 6,
  },
  comparativaTextoLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  comparativaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  comparativaBadgeText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  resumenDobleContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },
  tarjetaResumenMitad: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  tarjetaRachaEspecial: {
    backgroundColor: "#fffbeb",
    borderColor: "#f59e0b",
    borderWidth: 1.5,
  },
  textoResumenTitulo: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#1e293b",
  },
  textoResumenSub: {
    fontSize: 10,
    color: "#64748b",
    marginTop: 1,
  },
  textoDatoAzul: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2563eb",
  },
  textoDatoNaranja: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#ea580c",
  },
  emptyTextGrafica: {
    textAlign: "center",
    color: "#94a3b8",
    marginVertical: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContentCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    paddingVertical: 30,
    paddingHorizontal: 24,
    width: "85%",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#facc15",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#eab308",
    marginBottom: 20,
    textAlign: "center",
  },
  modalGiftEmoji: {
    fontSize: 70,
    marginVertical: 10,
  },
  modalSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginTop: 15,
    marginBottom: 25,
    textAlign: "center",
  },
  modalButton: {
    backgroundColor: "#fbbf24",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 16,
    width: "100%",
    alignItems: "center",
    shadowColor: "#f59e0b",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b",
  },
  filtroContainer: {
    flexDirection: "row",
    backgroundColor: "#e2e8f0",
    borderRadius: 8,
    padding: 2,
  },
  filtroBoton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  filtroBotonActivo: {
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  filtroTexto: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
  },
  filtroTextoActivo: {
    color: "#1e293b",
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: "#94a3b8",
    marginTop: 20,
  },
  historyItem: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#e2e8f0",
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
    fontSize: 14,
    fontWeight: "bold",
    color: "#0f172a",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  barraVaciaMini: {
    height: 8,
    backgroundColor: "#f1f5f9",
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
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 4,
  },
  itemComentario: {
    fontSize: 13,
    color: "#475569",
    marginTop: 4,
  },
  itemFecha: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "500",
  },
});
