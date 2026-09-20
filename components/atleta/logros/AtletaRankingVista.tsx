import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { rankingService, RankingAtleta } from "@/services/ranking.service";
import { useTheme } from "@/context/ThemeContext";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import AtletaRankingSkeleton from "./skeleton/AtletaRankingSkeleton";

type TipoFiltroAtleta = "global" | "companeros" | "club";

export default function AtletaRankingVista() {
  const { colors } = useTheme();

  const [tipoActivo, setTipoActivo] = useState<TipoFiltroAtleta>("global");
  const [anios, setAnios] = useState<number[]>([]);
  const [anioSeleccionado, setAnioSeleccionado] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [atletas, setAtletas] = useState<RankingAtleta[]>([]);

  useEffect(() => {
    const loadAnios = async () => {
      try {
        const data = await rankingService.getAnios();
        setAnios(data || []);
      } catch (err) {
        console.error("Error al obtener años:", err);
      }
    };
    loadAnios();
  }, []);

  const fetchRankingData = async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const anio = anioSeleccionado || undefined;

      if (tipoActivo === "global") {
        const res = await rankingService.getAtletasGlobal(anio);
        setAtletas(res.data);
      } else if (tipoActivo === "companeros") {
        const res = await rankingService.getAtletaCompaneros(anio);
        setAtletas(res.data);
      } else if (tipoActivo === "club") {
        const res = await rankingService.getAtletaClub(anio);
        setAtletas(res.data);
      }
    } catch (err) {
      console.error("Error cargando ranking:", err);
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankingData();
  }, [tipoActivo, anioSeleccionado]);

  // Recarga silenciosa en segundo plano para el Pull-to-Refresh
  const recargarSilencioso = useCallback(async () => {
    await fetchRankingData(true);
  }, [tipoActivo, anioSeleccionado]);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  const getMedalColor = (posicion: number) => {
    if (posicion === 1) return "#eab308";
    if (posicion === 2) return "#94a3b8";
    if (posicion === 3) return "#b45309";
    return colors.subtext;
  };

  const getEmptyMessage = () => {
    if (tipoActivo === "companeros") {
      return "No tienes entrenadores asignados o tus compañeros no registran logros aún.";
    }
    if (tipoActivo === "club") {
      return "No estás vinculado a ningún club actualmente o no hay logros registrados en tu organización.";
    }
    return "No hay atletas clasificados para los filtros seleccionados.";
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {loading && atletas.length === 0 ? (
        <AtletaRankingSkeleton />
      ) : (
        <>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Tabla de Clasificación
          </Text>

          {/* SELECTOR DE AÑO */}
          <View style={styles.filtroAnioWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.aniosScroll}
            >
              <TouchableOpacity
                onPress={() => setAnioSeleccionado("")}
                style={[
                  styles.anioChip,
                  anioSeleccionado === ""
                    ? {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      }
                    : {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                ]}
              >
                <Text
                  style={[
                    styles.anioText,
                    {
                      color: anioSeleccionado === "" ? "#ffffff" : colors.text,
                    },
                  ]}
                >
                  Histórico
                </Text>
              </TouchableOpacity>

              {anios.map((anio) => {
                const isSelected = anioSeleccionado === String(anio);
                return (
                  <TouchableOpacity
                    key={anio}
                    onPress={() => setAnioSeleccionado(String(anio))}
                    style={[
                      styles.anioChip,
                      isSelected
                        ? {
                            backgroundColor: colors.primary,
                            borderColor: colors.primary,
                          }
                        : {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                          },
                    ]}
                  >
                    <Text
                      style={[
                        styles.anioText,
                        { color: isSelected ? "#ffffff" : colors.text },
                      ]}
                    >
                      {anio}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* TABS DE ÁMBITO */}
          <View
            style={[styles.tabsContainer, { borderBottomColor: colors.border }]}
          >
            <TouchableOpacity
              style={[
                styles.tabButton,
                tipoActivo === "global" && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 2.5,
                },
              ]}
              onPress={() => setTipoActivo("global")}
            >
              <Ionicons
                name="trophy-outline"
                size={14}
                color={
                  tipoActivo === "global" ? colors.primary : colors.subtext
                }
              />
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      tipoActivo === "global" ? colors.primary : colors.subtext,
                    fontWeight: tipoActivo === "global" ? "700" : "500",
                  },
                ]}
              >
                Top General
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabButton,
                tipoActivo === "companeros" && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 2.5,
                },
              ]}
              onPress={() => setTipoActivo("companeros")}
            >
              <Ionicons
                name="people-outline"
                size={14}
                color={
                  tipoActivo === "companeros" ? colors.primary : colors.subtext
                }
              />
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      tipoActivo === "companeros"
                        ? colors.primary
                        : colors.subtext,
                    fontWeight: tipoActivo === "companeros" ? "700" : "500",
                  },
                ]}
              >
                Mis Compañeros
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabButton,
                tipoActivo === "club" && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 2.5,
                },
              ]}
              onPress={() => setTipoActivo("club")}
            >
              <Ionicons
                name="shield-outline"
                size={14}
                color={tipoActivo === "club" ? colors.primary : colors.subtext}
              />
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      tipoActivo === "club" ? colors.primary : colors.subtext,
                    fontWeight: tipoActivo === "club" ? "700" : "500",
                  },
                ]}
              >
                Mi Club
              </Text>
            </TouchableOpacity>
          </View>

          {/* RESULTADOS */}
          {loading ? (
            <AtletaRankingSkeleton soloTarjetas />
          ) : atletas.length === 0 ? (
            <View
              style={[
                styles.emptyContainer,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="bar-chart-outline"
                size={36}
                color={colors.subtext}
                style={{ opacity: 0.5, marginBottom: 8 }}
              />
              <Text style={[styles.emptyText, { color: colors.subtext }]}>
                {getEmptyMessage()}
              </Text>
            </View>
          ) : (
            atletas.map((atleta, index) => {
              const posicion = index + 1;
              const esPodio = posicion <= 3;
              const persona = atleta.persona;

              return (
                <View
                  key={atleta.id}
                  style={[
                    styles.rankCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: esPodio
                        ? getMedalColor(posicion)
                        : colors.border,
                    },
                  ]}
                >
                  <View style={styles.rankBadge}>
                    {esPodio ? (
                      <Ionicons
                        name="medal"
                        size={26}
                        color={getMedalColor(posicion)}
                      />
                    ) : (
                      <Text
                        style={[styles.rankNumber, { color: colors.subtext }]}
                      >
                        #{posicion}
                      </Text>
                    )}
                  </View>

                  <View
                    style={[
                      styles.avatarPlaceholder,
                      { backgroundColor: colors.primary + "15" },
                    ]}
                  >
                    {persona?.foto_perfil ? (
                      <Image
                        source={{ uri: persona.foto_perfil }}
                        style={styles.avatar}
                      />
                    ) : (
                      <Text
                        style={[
                          styles.avatarInitials,
                          { color: colors.primary },
                        ]}
                      >
                        {persona
                          ? `${persona.nombre[0]}${persona.apellido[0]}`
                          : "AT"}
                      </Text>
                    )}
                  </View>

                  <View style={styles.infoCol}>
                    <Text
                      style={[styles.nombre, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {persona?.nombre} {persona?.apellido}
                    </Text>
                    <Text style={[styles.subInfo, { color: colors.subtext }]}>
                      {atleta.total_logros}{" "}
                      {atleta.total_logros === 1 ? "éxito" : "éxitos"} logrados
                    </Text>
                  </View>

                  <View style={styles.puntosCol}>
                    <Text
                      style={[styles.puntosValor, { color: colors.primary }]}
                    >
                      {atleta.puntos_totales}
                    </Text>
                    <Text
                      style={[styles.puntosLabel, { color: colors.subtext }]}
                    >
                      pts
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  scrollContent: { paddingBottom: 35 },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    marginLeft: 2,
  },
  filtroAnioWrapper: { marginBottom: 10 },
  aniosScroll: { gap: 8, paddingVertical: 2 },
  anioChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  anioText: { fontSize: 12, fontWeight: "600" },
  tabsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    marginBottom: 14,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingBottom: 8,
    paddingHorizontal: 6,
  },
  tabText: { fontSize: 13 },
  rankCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  rankBadge: { width: 34, alignItems: "center", justifyContent: "center" },
  rankNumber: { fontSize: 15, fontWeight: "bold" },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 10,
    overflow: "hidden",
  },
  avatar: { width: "100%", height: "100%" },
  avatarInitials: { fontSize: 12, fontWeight: "bold" },
  infoCol: { flex: 1 },
  nombre: { fontSize: 14, fontWeight: "bold" },
  subInfo: { fontSize: 11, marginTop: 2 },
  puntosCol: { alignItems: "flex-end", minWidth: 50 },
  puntosValor: { fontSize: 16, fontWeight: "bold" },
  puntosLabel: { fontSize: 10, marginTop: -2 },
  emptyContainer: {
    padding: 28,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyText: { fontSize: 13, textAlign: "center", lineHeight: 18 },
});
