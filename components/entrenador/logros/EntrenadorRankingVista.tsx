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
import {
  rankingService,
  RankingAtleta,
  RankingClub,
} from "@/services/ranking.service";
import { useTheme } from "@/context/ThemeContext";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import EntrenadorRankingSkeleton from "./skeleton/EntrenadorRankingSkeleton";

type TipoRanking =
  | "atletas_global"
  | "mis_atletas"
  | "clubes_global"
  | "atletas_club";

export default function EntrenadorRankingVista() {
  const { colors } = useTheme();

  const [tipoActivo, setTipoActivo] = useState<TipoRanking>("mis_atletas");
  const [anios, setAnios] = useState<number[]>([]);
  const [anioSeleccionado, setAnioSeleccionado] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [atletas, setAtletas] = useState<RankingAtleta[]>([]);
  const [clubes, setClubes] = useState<RankingClub[]>([]);

  // Cargar lista de años disponibles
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

  // Cargar datos según la pestaña y el año seleccionado
  const fetchRankingData = async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const anioFiltro = anioSeleccionado || undefined;

      if (tipoActivo === "mis_atletas") {
        const res = await rankingService.getMisAtletas(anioFiltro);
        setAtletas(res.data);
      } else if (tipoActivo === "atletas_global") {
        const res = await rankingService.getAtletasGlobal(anioFiltro);
        setAtletas(res.data);
      } else if (tipoActivo === "atletas_club") {
        const res = await rankingService.getAtletasClub(anioFiltro);
        setAtletas(res.data);
      } else if (tipoActivo === "clubes_global") {
        const res = await rankingService.getClubesGlobal(anioFiltro);
        setClubes(res.data);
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

  // Medallas para el podio (Top 3)
  const getMedalColor = (posicion: number) => {
    if (posicion === 1) return "#eab308"; // Oro
    if (posicion === 2) return "#94a3b8"; // Plata
    if (posicion === 3) return "#b45309"; // Bronce
    return colors.subtext;
  };

  const esModoClubes = tipoActivo === "clubes_global";

  if (loading && atletas.length === 0 && clubes.length === 0) {
    return <EntrenadorRankingSkeleton />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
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
                { color: anioSeleccionado === "" ? "#ffffff" : colors.text },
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

      {/* PESTAÑAS DE ÁMBITO */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.tabsScroll,
          { borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tabButton,
            tipoActivo === "mis_atletas" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2.5,
            },
          ]}
          onPress={() => setTipoActivo("mis_atletas")}
        >
          <Ionicons
            name="person-outline"
            size={14}
            color={
              tipoActivo === "mis_atletas" ? colors.primary : colors.subtext
            }
          />
          <Text
            style={[
              styles.tabText,
              {
                color:
                  tipoActivo === "mis_atletas"
                    ? colors.primary
                    : colors.subtext,
                fontWeight: tipoActivo === "mis_atletas" ? "700" : "500",
              },
            ]}
          >
            Mis Atletas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            tipoActivo === "atletas_club" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2.5,
            },
          ]}
          onPress={() => setTipoActivo("atletas_club")}
        >
          <Ionicons
            name="people-outline"
            size={14}
            color={
              tipoActivo === "atletas_club" ? colors.primary : colors.subtext
            }
          />
          <Text
            style={[
              styles.tabText,
              {
                color:
                  tipoActivo === "atletas_club"
                    ? colors.primary
                    : colors.subtext,
                fontWeight: tipoActivo === "atletas_club" ? "700" : "500",
              },
            ]}
          >
            Atletas del Club
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            tipoActivo === "atletas_global" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2.5,
            },
          ]}
          onPress={() => setTipoActivo("atletas_global")}
        >
          <Ionicons
            name="trophy-outline"
            size={14}
            color={
              tipoActivo === "atletas_global" ? colors.primary : colors.subtext
            }
          />
          <Text
            style={[
              styles.tabText,
              {
                color:
                  tipoActivo === "atletas_global"
                    ? colors.primary
                    : colors.subtext,
                fontWeight: tipoActivo === "atletas_global" ? "700" : "500",
              },
            ]}
          >
            Top Municipal
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            tipoActivo === "clubes_global" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2.5,
            },
          ]}
          onPress={() => setTipoActivo("clubes_global")}
        >
          <Ionicons
            name="shield-outline"
            size={14}
            color={
              tipoActivo === "clubes_global" ? colors.primary : colors.subtext
            }
          />
          <Text
            style={[
              styles.tabText,
              {
                color:
                  tipoActivo === "clubes_global"
                    ? colors.primary
                    : colors.subtext,
                fontWeight: tipoActivo === "clubes_global" ? "700" : "500",
              },
            ]}
          >
            Clubes
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* CONTENIDO DEL RANKING */}
      {loading ? (
        <View style={styles.rankListPlaceholder}>
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              style={[
                styles.rankCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: 0.6,
                },
              ]}
            >
              <View
                style={[
                  styles.avatarPlaceholder,
                  { backgroundColor: colors.inputBg },
                ]}
              />
              <View style={styles.infoCol}>
                <View
                  style={{
                    backgroundColor: colors.inputBg,
                    width: "60%",
                    height: 14,
                    borderRadius: 4,
                  }}
                />
                <View
                  style={{
                    backgroundColor: colors.inputBg,
                    width: "40%",
                    height: 10,
                    borderRadius: 4,
                    marginTop: 6,
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      ) : esModoClubes ? (
        clubes.length === 0 ? (
          <View
            style={[
              styles.emptyContainer,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="shield-outline"
              size={36}
              color={colors.subtext}
              style={{ opacity: 0.5, marginBottom: 8 }}
            />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              No hay clubes con puntaje registrado para este período.
            </Text>
          </View>
        ) : (
          clubes.map((club, index) => {
            const posicion = index + 1;
            const esPodio = posicion <= 3;

            return (
              <View
                key={club.id}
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

                <View style={styles.avatarPlaceholder}>
                  {club.logo_url ? (
                    <Image
                      source={{ uri: club.logo_url }}
                      style={styles.avatar}
                    />
                  ) : (
                    <Ionicons name="shield" size={18} color={colors.primary} />
                  )}
                </View>

                <View style={styles.infoCol}>
                  <Text
                    style={[styles.nombre, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {club.nombre_escuela}
                  </Text>
                  <Text style={[styles.subInfo, { color: colors.subtext }]}>
                    {club.total_logros}{" "}
                    {club.total_logros === 1 ? "logro" : "logros"} computados
                  </Text>
                </View>

                <View style={styles.puntosCol}>
                  <Text style={[styles.puntosValor, { color: colors.primary }]}>
                    {club.puntos_totales}
                  </Text>
                  <Text style={[styles.puntosLabel, { color: colors.subtext }]}>
                    pts
                  </Text>
                </View>
              </View>
            );
          })
        )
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
            No se encontraron atletas clasificados en esta categoría.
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
                  <Text style={[styles.rankNumber, { color: colors.subtext }]}>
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
                    style={[styles.avatarInitials, { color: colors.primary }]}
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
                  {atleta.total_logros === 1 ? "éxito" : "éxitos"} registrados
                </Text>
              </View>

              <View style={styles.puntosCol}>
                <Text style={[styles.puntosValor, { color: colors.primary }]}>
                  {atleta.puntos_totales}
                </Text>
                <Text style={[styles.puntosLabel, { color: colors.subtext }]}>
                  pts
                </Text>
              </View>
            </View>
          );
        })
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
  tabsScroll: {
    gap: 14,
    borderBottomWidth: 1,
    marginBottom: 14,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
  tabText: { fontSize: 13 },
  rankListPlaceholder: { gap: 8 },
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
  emptyText: { fontSize: 13, textAlign: "center" },
});
