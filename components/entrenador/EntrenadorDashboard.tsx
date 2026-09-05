import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
  Dimensions,
  Linking,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/context/ThemeContext";
import { api } from "@/services/api";
import { AtletaApiService, AtletaItem } from "@/services/atleta.service";
import { AnuncioApiService, AnuncioItem } from "@/services/anuncio.service";
import AtletaFormModal from "@/components/entrenador/atletas/AtletaFormModal";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 36;
const HERO_HEIGHT = 330;

export default function EntrenadorDashboard() {
  const router = useRouter();
  const { colors } = useTheme();

  const [nombre, setNombre] = useState("Entrenador");
  const [apellido, setApellido] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [anuncios, setAnuncios] = useState<AnuncioItem[]>([]);
  const [anuncioActivo, setAnuncioActivo] = useState(0);
  const [imagenesFallidas, setImagenesFallidas] = useState<
    Record<number, boolean>
  >({});

  const scrollRef = useRef<ScrollView>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const [atletasRecientes, setAtletasRecientes] = useState<AtletaItem[]>([]);
  const [modalAtletaVisible, setModalAtletaVisible] = useState(false);
  const [metricas, setMetricas] = useState({
    totalAtletas: 0,
    evaluacionesMes: 12,
    alertasFisicas: 2,
    sesionesHoy: 1,
  });

  const resolverUrlImagen = (anuncio: AnuncioItem): string | null => {
    const raw = anuncio.imagen_url || anuncio.ruta_imagen;
    if (!raw || typeof raw !== "string" || raw.trim() === "") return null;

    let url = raw.trim().replace(/\\/g, "/");

    let baseHost = "";
    if (api.defaults?.baseURL) {
      const match = api.defaults.baseURL.match(/^(https?:\/\/[^\/]+)/i);
      baseHost = match
        ? match[1]
        : api.defaults.baseURL.replace(/\/api.*$/, "").replace(/\/v1.*$/, "");
    }

    if (url.startsWith("http://") || url.startsWith("https://")) {
      if (
        baseHost &&
        (url.includes("localhost") || url.includes("127.0.0.1"))
      ) {
        url = url.replace(
          /https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
          baseHost,
        );
      }
      return url;
    }

    const cleanPath = url.replace(/^\/?(public\/|storage\/)*/i, "");
    return baseHost
      ? `${baseHost}/storage/${cleanPath}`
      : `/storage/${cleanPath}`;
  };

  const cargarDatos = async () => {
    try {
      const storedNombre = await AsyncStorage.getItem("nombre");
      const storedApellido = await AsyncStorage.getItem("apellido");
      if (storedNombre) setNombre(storedNombre);
      if (storedApellido) setApellido(storedApellido);

      const [atletasRes, anunciosRes] = await Promise.all([
        AtletaApiService.listar({ perPage: 5 }).catch(() => null),
        AnuncioApiService.obtenerActivos().catch(() => []),
      ]);

      setAtletasRecientes(atletasRes?.data || []);
      setAnuncios(anunciosRes || []);
      setImagenesFallidas({});
      setMetricas((prev) => ({
        ...prev,
        totalAtletas: atletasRes?.total || 0,
      }));
    } catch {
      // Manejo silencioso
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (anuncios.length > 1) {
      timerRef.current = setInterval(() => {
        setAnuncioActivo((prev) => {
          const siguiente = (prev + 1) % anuncios.length;
          scrollRef.current?.scrollTo({
            x: siguiente * CARD_WIDTH,
            animated: true,
          });
          return siguiente;
        });
      }, 7000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [anuncios.length]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / CARD_WIDTH);
    if (index !== anuncioActivo && index >= 0 && index < anuncios.length) {
      setAnuncioActivo(index);
    }
  };

  const irAAnuncio = (index: number) => {
    setAnuncioActivo(index);
    scrollRef.current?.scrollTo({ x: index * CARD_WIDTH, animated: true });
  };

  const getTipoVisual = (tipo?: string) => {
    switch (tipo?.toLowerCase()) {
      case "advertencia":
        return {
          bgDark: "#9a3412",
          pillBg: "rgba(245, 158, 11, 0.85)",
          pillBorder: "rgba(252, 211, 77, 0.5)",
          texto: "Advertencia",
          icon: "alert-circle" as const,
        };
      case "exito":
        return {
          bgDark: "#064e3b",
          pillBg: "rgba(16, 185, 129, 0.85)",
          pillBorder: "rgba(110, 231, 183, 0.5)",
          texto: "Éxito",
          icon: "shield-checkmark" as const,
        };
      case "info":
      default:
        return {
          bgDark: "#1e3a8a",
          pillBg: "rgba(59, 130, 246, 0.85)",
          pillBorder: "rgba(147, 197, 253, 0.5)",
          texto: "Información",
          icon: "information-circle" as const,
        };
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            cargarDatos();
          }}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      {/* BIENVENIDA */}
      <View
        style={[
          styles.welcomeCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.welcomeInfo}>
          <Text style={[styles.welcomeSubtitle, { color: colors.subtext }]}>
            Panel Técnico
          </Text>
          <Text style={[styles.welcomeTitle, { color: colors.text }]}>
            Prof. {nombre} {apellido}
          </Text>
          <View
            style={[
              styles.badgeContainer,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="shield-checkmark"
              size={13}
              color={colors.primary}
            />
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              ENTRENADOR PRINCIPAL
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.iconAvatar,
            { backgroundColor: colors.primarySoft, borderColor: colors.border },
          ]}
        >
          <Ionicons name="clipboard-outline" size={28} color={colors.primary} />
        </View>
      </View>

      {/* CARRUSEL DE ANUNCIOS */}
      {anuncios.length > 0 && (
        <View style={styles.heroCarruselContainer}>
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
            style={styles.heroScrollView}
            contentContainerStyle={{ height: HERO_HEIGHT }}
          >
            {anuncios.map((anuncio) => {
              const visual = getTipoVisual(anuncio.tipo);
              const imgUri = resolverUrlImagen(anuncio);
              const puedeMostrarImagen =
                imgUri && !imagenesFallidas[anuncio.id];

              return (
                <View
                  key={anuncio.id}
                  style={[styles.heroSlide, { backgroundColor: visual.bgDark }]}
                >
                  {/* Foto de fondo con velo oscuro al 60% */}
                  {puedeMostrarImagen ? (
                    <>
                      <Image
                        source={{ uri: imgUri }}
                        style={styles.heroBgImage}
                        resizeMode="cover"
                        onError={() => {
                          setImagenesFallidas((prev) => ({
                            ...prev,
                            [anuncio.id]: true,
                          }));
                        }}
                      />
                      <View
                        style={[
                          StyleSheet.absoluteFillObject,
                          {
                            backgroundColor: "rgba(0, 0, 0, 0.60)",
                            borderRadius: 24,
                          },
                        ]}
                      />
                    </>
                  ) : null}

                  {/* Contenido centrado */}
                  <View style={styles.heroSlideContent}>
                    <View
                      style={[
                        styles.heroPillBadge,
                        {
                          backgroundColor: visual.pillBg,
                          borderColor: visual.pillBorder,
                        },
                      ]}
                    >
                      <Ionicons
                        name={visual.icon}
                        size={13}
                        color="#ffffff"
                        style={{ marginRight: 5 }}
                      />
                      <Text style={styles.heroPillBadgeText}>
                        {visual.texto.toUpperCase()}
                      </Text>
                    </View>

                    <Text style={styles.heroTitle} numberOfLines={2}>
                      {anuncio.titulo}
                    </Text>

                    <Text style={styles.heroDesc} numberOfLines={3}>
                      {anuncio.descripcion}
                    </Text>

                    {anuncio.url_accion ? (
                      <TouchableOpacity
                        style={styles.heroActionBtn}
                        activeOpacity={0.85}
                        onPress={() =>
                          Linking.openURL(anuncio.url_accion!).catch(() => {})
                        }
                      >
                        <Text style={styles.heroActionBtnText}>
                          Conocer más detalles
                        </Text>
                        <Ionicons
                          name="arrow-forward"
                          size={16}
                          color="#111827"
                        />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </ScrollView>

          {/* Puntos de paginación */}
          {anuncios.length > 1 && (
            <View style={styles.heroDotsWrapper}>
              {anuncios.map((_, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => irAAnuncio(idx)}
                  style={[
                    styles.heroDot,
                    anuncioActivo === idx
                      ? styles.heroDotActive
                      : styles.heroDotInactive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>
      )}

      {/* MÉTRICAS */}
      <View style={styles.metricsGrid}>
        <TouchableOpacity
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => router.push("/(panel)/gestion")}
        >
          <View
            style={[
              styles.metricIconBg,
              { backgroundColor: colors.primarySoft },
            ]}
          >
            <Ionicons name="people" size={20} color={colors.primary} />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.totalAtletas}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Atletas Activos
          </Text>
        </TouchableOpacity>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#f0fdf4" }]}>
            <Ionicons name="fitness" size={20} color="#16a34a" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.evaluacionesMes}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Evaluaciones (Mes)
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#fef2f2" }]}>
            <Ionicons name="warning" size={20} color="#ef4444" />
          </View>
          <Text style={[styles.metricNumber, { color: "#ef4444" }]}>
            {metricas.alertasFisicas}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Alertas / Fatiga
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.metricIconBg, { backgroundColor: "#faf5ff" }]}>
            <Ionicons name="calendar" size={20} color="#9333ea" />
          </View>
          <Text style={[styles.metricNumber, { color: colors.text }]}>
            {metricas.sesionesHoy}
          </Text>
          <Text style={[styles.metricLabel, { color: colors.subtext }]}>
            Sesiones Hoy
          </Text>
        </View>
      </View>

      {/* ACCIONES DE CAMPO */}
      <Text style={[styles.sectionHeader, { color: colors.text }]}>
        Acciones de Campo
      </Text>
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[
            styles.actionButtonPrimary,
            { backgroundColor: colors.primary },
          ]}
          onPress={() => setModalAtletaVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.actionIconCircle}>
            <Ionicons name="person-add" size={24} color="#ffffff" />
          </View>
          <View style={styles.actionTextWrapper}>
            <Text style={styles.actionPrimaryTitle}>
              Registro Rápido de Atleta
            </Text>
            <Text style={styles.actionPrimarySub}>
              Añade un nuevo expediente al sistema de inmediato
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ffffff" />
        </TouchableOpacity>

        <View style={styles.secondaryActionsRow}>
          <TouchableOpacity
            style={[
              styles.actionCardSecondary,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => router.push("/(panel)/gestion")}
            activeOpacity={0.8}
          >
            <Ionicons name="list-outline" size={24} color={colors.primary} />
            <Text style={[styles.actionSecondaryTitle, { color: colors.text }]}>
              Nómina
            </Text>
            <Text
              style={[styles.actionSecondarySub, { color: colors.subtext }]}
            >
              Atletas y clubes
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionCardSecondary,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => router.push("/(panel)/estadisticas")}
            activeOpacity={0.8}
          >
            <Ionicons
              name="bar-chart-outline"
              size={24}
              color={colors.primary}
            />
            <Text style={[styles.actionSecondaryTitle, { color: colors.text }]}>
              Rendimiento
            </Text>
            <Text
              style={[styles.actionSecondarySub, { color: colors.subtext }]}
            >
              Métricas grupales
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ATLETAS RECIENTES */}
      <View style={styles.sectionHeaderRow}>
        <Text
          style={[
            styles.sectionHeader,
            { color: colors.text, marginBottom: 0 },
          ]}
        >
          Atletas Recientemente Registrados
        </Text>
        <TouchableOpacity onPress={() => router.push("/(panel)/gestion")}>
          <Text style={[styles.verTodoText, { color: colors.primary }]}>
            Ver todos
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.atletasRow}
      >
        {atletasRecientes.length === 0 ? (
          <Text style={[styles.emptySubText, { color: colors.subtext }]}>
            No hay registros recientes.
          </Text>
        ) : (
          atletasRecientes.map((atl) => (
            <View
              key={atl.id}
              style={[
                styles.atletaMiniCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.miniAvatar,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                {atl.foto_perfil ? (
                  <Image
                    source={{
                      uri: atl.foto_perfil.startsWith("http")
                        ? atl.foto_perfil
                        : `${api.defaults.baseURL?.replace(/\/api.*$/, "").replace(/\/v1.*$/, "")}/storage/${atl.foto_perfil}`,
                    }}
                    style={styles.miniAvatarImg}
                  />
                ) : (
                  <Text
                    style={[styles.miniAvatarText, { color: colors.primary }]}
                  >
                    {atl.nombre.charAt(0)}
                    {atl.apellido.charAt(0)}
                  </Text>
                )}
              </View>
              <Text
                style={[styles.miniAtletaName, { color: colors.text }]}
                numberOfLines={1}
              >
                {atl.nombre}
              </Text>
              <Text style={[styles.miniAtletaSub, { color: colors.subtext }]}>
                {atl.edad} años
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* MODAL DE REGISTRO RÁPIDO */}
      <AtletaFormModal
        visible={modalAtletaVisible}
        atletaAEditar={null}
        onClose={() => setModalAtletaVisible(false)}
        onSuccess={() => {
          setModalAtletaVisible(false);
          cargarDatos();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "transparent" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 18, paddingBottom: 95 },
  welcomeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  welcomeInfo: { flex: 1 },
  welcomeSubtitle: { fontSize: 12, fontWeight: "600" },
  welcomeTitle: { fontSize: 19, fontWeight: "bold", marginTop: 2 },
  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 6,
    gap: 4,
  },
  badgeText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.4 },
  iconAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },

  /* ================= ESTILOS HERO DEL CARRUSEL ================= */
  heroCarruselContainer: {
    width: CARD_WIDTH,
    height: HERO_HEIGHT,
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 8,
  },
  heroScrollView: {
    width: CARD_WIDTH,
    height: HERO_HEIGHT,
    borderRadius: 24,
  },
  heroSlide: {
    width: CARD_WIDTH,
    height: HERO_HEIGHT,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    position: "relative",
  },
  heroBgImage: {
    position: "absolute",
    top: 0,
    left: 0,
    width: CARD_WIDTH,
    height: HERO_HEIGHT,
    borderRadius: 24,
  },
  heroSlideContent: {
    width: "100%",
    paddingHorizontal: 22,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  heroPillBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
  },
  heroPillBadgeText: {
    color: "#ffffff",
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 8,
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    lineHeight: 27,
  },
  heroDesc: {
    fontSize: 13,
    color: "#e2e8f0",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 16,
    textShadowColor: "rgba(0, 0, 0, 0.65)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  heroActionBtnText: {
    color: "#111827",
    fontSize: 13,
    fontWeight: "800",
  },
  heroDotsWrapper: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    zIndex: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  heroDot: {
    height: 7,
    borderRadius: 3.5,
  },
  heroDotActive: {
    width: 20,
    backgroundColor: "#ffffff",
  },
  heroDotInactive: {
    width: 7,
    backgroundColor: "rgba(255, 255, 255, 0.45)",
  },

  /* ================= MÉTRICAS Y LISTAS ================= */
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: 20,
  },
  metricCard: { width: "48%", padding: 14, borderRadius: 14, borderWidth: 1 },
  metricIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  metricNumber: { fontSize: 22, fontWeight: "bold" },
  metricLabel: { fontSize: 12, fontWeight: "500", marginTop: 2 },
  sectionHeader: { fontSize: 16, fontWeight: "bold", marginBottom: 10 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  verTodoText: { fontSize: 12, fontWeight: "bold" },
  actionsContainer: { gap: 10, marginBottom: 20 },
  actionButtonPrimary: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
  },
  actionIconCircle: { marginRight: 12 },
  actionTextWrapper: { flex: 1 },
  actionPrimaryTitle: { color: "#ffffff", fontSize: 15, fontWeight: "bold" },
  actionPrimarySub: {
    color: "#ffffff",
    opacity: 0.85,
    fontSize: 11,
    marginTop: 2,
  },
  secondaryActionsRow: { flexDirection: "row", gap: 10 },
  actionCardSecondary: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionSecondaryTitle: { fontSize: 14, fontWeight: "bold", marginTop: 8 },
  actionSecondarySub: { fontSize: 11, marginTop: 2 },
  atletasRow: { gap: 10, paddingVertical: 4 },
  atletaMiniCard: {
    width: 95,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  miniAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  miniAvatarImg: { width: "100%", height: "100%" },
  miniAvatarText: { fontSize: 14, fontWeight: "bold" },
  miniAtletaName: { fontSize: 12, fontWeight: "bold", textAlign: "center" },
  miniAtletaSub: { fontSize: 10 },
  emptySubText: { fontSize: 12, fontStyle: "italic", paddingVertical: 8 },
});
