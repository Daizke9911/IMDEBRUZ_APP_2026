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
import { PerfilService } from "@/services/perfil.service";
import { AgendaService, Actividad } from "@/services/agenda.service";
import AtletaFormModal from "@/components/entrenador/atletas/AtletaFormModal";
import TomarAsistenciaModal from "@/components/entrenador/agenda/TomarAsistenciaModal";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 36;
const HERO_HEIGHT = 330;

export default function EntrenadorDashboard() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [nombre, setNombre] = useState("Entrenador");
  const [apellido, setApellido] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);
  const [disciplina, setDisciplina] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Anuncios
  const [anuncios, setAnuncios] = useState<AnuncioItem[]>([]);
  const [anuncioActivo, setAnuncioActivo] = useState(0);
  const [imagenesFallidas, setImagenesFallidas] = useState<
    Record<number, boolean>
  >({});

  const scrollRef = useRef<ScrollView>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Atletas y Agenda
  const [atletasRecientes, setAtletasRecientes] = useState<AtletaItem[]>([]);
  const [totalAtletas, setTotalAtletas] = useState(0);
  const [modalAtletaVisible, setModalAtletaVisible] = useState(false);

  // Evento activo o próximo
  const [eventoAgenda, setEventoAgenda] = useState<{
    actividad: Actividad;
    estado: "activo" | "proximo";
  } | null>(null);
  const [modalAsistenciaVisible, setModalAsistenciaVisible] = useState(false);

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

  const resolverUrlFoto = (url?: string | null): string | null => {
    if (!url) return null;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;

    const baseHost = api.defaults?.baseURL
      ? api.defaults.baseURL.replace(/\/api.*$/, "").replace(/\/v1.*$/, "")
      : "";
    const cleanPath = url.replace(/^\/?(public\/|storage\/)*/i, "");
    return baseHost
      ? `${baseHost}/storage/${cleanPath}`
      : `/storage/${cleanPath}`;
  };

  const formatearFechaEvento = (inicio?: string, fin?: string) => {
    if (!inicio) return "";
    const cleanIni = inicio.split("T")[0];
    const [yI, mI, dI] = cleanIni.split("-");
    if (!fin || fin === inicio) {
      return `${dI}/${mI}/${yI}`;
    }
    const cleanFin = fin.split("T")[0];
    const [yF, mF, dF] = cleanFin.split("-");
    return `${dI}/${mI} al ${dF}/${mF}/${yF}`;
  };

  const cargarDatos = async () => {
    try {
      const storedNombre = await AsyncStorage.getItem("nombre");
      const storedApellido = await AsyncStorage.getItem("apellido");
      const storedFoto = await AsyncStorage.getItem("foto_perfil_url");

      if (storedNombre) setNombre(storedNombre);
      if (storedApellido) setApellido(storedApellido);
      if (storedFoto) setFotoPerfil(storedFoto);

      const [perfilRes, atletasRes, anunciosRes, agendaVigenteRes] =
        await Promise.all([
          PerfilService.getPerfil().catch(() => null),
          AtletaApiService.listar({ perPage: 5 }).catch(() => null),
          AnuncioApiService.obtenerActivos().catch(() => []),
          AgendaService.getAgendaVigente().catch(() => null),
        ]);

      if (perfilRes?.data) {
        const p = perfilRes.data;
        if (p.nombre) setNombre(p.nombre);
        if (p.apellido) setApellido(p.apellido);
        if (p.foto_perfil_url || p.foto_perfil) {
          setFotoPerfil(p.foto_perfil_url || p.foto_perfil);
        }
        if (p.entrenador?.disciplina) {
          setDisciplina(p.entrenador.disciplina);
        }
      }

      setAtletasRecientes(atletasRes?.data || []);
      setTotalAtletas(atletasRes?.total || 0);
      setAnuncios(anunciosRes || []);
      setImagenesFallidas({});

      // Determinar evento activo o próximo evento de la agenda
      if (agendaVigenteRes?.id) {
        const calData = await AgendaService.getCalendario(
          agendaVigenteRes.id,
        ).catch(() => null);

        if (calData?.actividades && calData.actividades.length > 0) {
          const hoyStr = new Date().toISOString().split("T")[0];

          // 1. Buscar si hay una actividad activa hoy
          const activo = calData.actividades.find((a: Actividad) => {
            if (!a.fecha_inicio) return false;
            const ini = a.fecha_inicio.split("T")[0];
            const fin = a.fecha_fin ? a.fecha_fin.split("T")[0] : ini;
            return hoyStr >= ini && hoyStr <= fin;
          });

          if (activo) {
            setEventoAgenda({ actividad: activo, estado: "activo" });
          } else {
            // 2. Si no hay activa hoy, buscar el próximo evento futuro más cercano
            const futuros = calData.actividades
              .filter(
                (a: Actividad) =>
                  a.fecha_inicio && a.fecha_inicio.split("T")[0] > hoyStr,
              )
              .sort((a: Actividad, b: Actividad) =>
                a.fecha_inicio.localeCompare(b.fecha_inicio),
              );

            if (futuros.length > 0) {
              setEventoAgenda({ actividad: futuros[0], estado: "proximo" });
            } else {
              setEventoAgenda(null);
            }
          }
        } else {
          setEventoAgenda(null);
        }
      } else {
        setEventoAgenda(null);
      }
    } catch {
      // Silencioso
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

  const uriFotoFinal = resolverUrlFoto(fotoPerfil);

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
      {/* BIENVENIDA / CARTA DE PRESENTACIÓN */}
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

          {disciplina ? (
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
                name="fitness-outline"
                size={13}
                color={colors.primary}
              />
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                {disciplina.toUpperCase()}
              </Text>
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.iconAvatar,
            { backgroundColor: colors.primarySoft, borderColor: colors.border },
          ]}
        >
          {uriFotoFinal ? (
            <Image
              source={{ uri: uriFotoFinal }}
              style={styles.avatarImg}
              resizeMode="cover"
            />
          ) : (
            <Ionicons name="person" size={26} color={colors.primary} />
          )}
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

      {/* RESUMEN DE ATLETAS ACTIVOS */}
      <TouchableOpacity
        style={[
          styles.singleMetricCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() =>
          router.push({
            pathname: "/(panel)/gestion",
            params: { seccion: "atletas" },
          })
        }
        activeOpacity={0.8}
      >
        <View
          style={[styles.metricIconBg, { backgroundColor: colors.primarySoft }]}
        >
          <Ionicons name="people" size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.singleMetricLabel, { color: colors.subtext }]}>
            Nómina Bajo Tu Cargo
          </Text>
          <Text style={[styles.singleMetricTitle, { color: colors.text }]}>
            {totalAtletas}{" "}
            {totalAtletas === 1 ? "Atleta Activo" : "Atletas Activos"}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.subtext} />
      </TouchableOpacity>

      {/* CARTA DEL EVENTO ACTIVO O PRÓXIMO EN AGENDA */}
      <View
        style={[
          styles.agendaEventCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.agendaHeaderRow}>
          <View
            style={[
              styles.agendaStatusPill,
              eventoAgenda?.estado === "activo"
                ? {
                    backgroundColor: isDark ? "#064e3b" : "#dcfce7",
                    borderColor: isDark ? "#059669" : "#86efac",
                  }
                : {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.border,
                  },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    eventoAgenda?.estado === "activo"
                      ? "#16a34a"
                      : colors.primary,
                },
              ]}
            />
            <Text
              style={[
                styles.agendaStatusPillText,
                {
                  color:
                    eventoAgenda?.estado === "activo"
                      ? "#16a34a"
                      : colors.primary,
                },
              ]}
            >
              {eventoAgenda
                ? eventoAgenda.estado === "activo"
                  ? "EVENTO ACTIVO HOY"
                  : "PRÓXIMA ACTIVIDAD EN AGENDA"
                : "AGENDA ANUAL"}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(panel)/gestion",
                params: { seccion: "agenda" },
              })
            }
          >
            <Text style={[styles.verAgendaLink, { color: colors.primary }]}>
              Ver Calendario
            </Text>
          </TouchableOpacity>
        </View>

        {eventoAgenda ? (
          <>
            <Text style={[styles.agendaEventTitle, { color: colors.text }]}>
              {eventoAgenda.actividad.titulo}
            </Text>

            <View style={styles.eventMetaInfoRow}>
              <View style={styles.metaItem}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={colors.primary}
                />
                <Text style={[styles.metaItemText, { color: colors.subtext }]}>
                  {formatearFechaEvento(
                    eventoAgenda.actividad.fecha_inicio,
                    eventoAgenda.actividad.fecha_fin,
                  )}
                </Text>
              </View>

              {eventoAgenda.actividad.lugar ? (
                <View style={styles.metaItem}>
                  <Ionicons
                    name="location-outline"
                    size={14}
                    color={colors.subtext}
                  />
                  <Text
                    style={[styles.metaItemText, { color: colors.subtext }]}
                    numberOfLines={1}
                  >
                    {eventoAgenda.actividad.lugar}
                  </Text>
                </View>
              ) : null}
            </View>

            {eventoAgenda.actividad.descripcion ? (
              <Text
                style={[styles.agendaEventDesc, { color: colors.subtext }]}
                numberOfLines={2}
              >
                {eventoAgenda.actividad.descripcion}
              </Text>
            ) : null}

            {/* BOTÓN TOMAR ASISTENCIA (SI REQUIERE ASISTENCIA) */}
            {eventoAgenda.actividad.requiere_asistencia && (
              <TouchableOpacity
                style={[
                  styles.btnAsistenciaEvento,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => setModalAsistenciaVisible(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="clipboard-outline" size={17} color="#ffffff" />
                <Text style={styles.btnAsistenciaEventoText}>
                  Tomar Asistencia de Campo
                </Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <View style={styles.sinEventosBox}>
            <Ionicons
              name="calendar-clear-outline"
              size={32}
              color={colors.subtext}
            />
            <Text style={[styles.sinEventosTitle, { color: colors.text }]}>
              Sin Convocatorias Próximas
            </Text>
            <Text style={[styles.sinEventosSub, { color: colors.subtext }]}>
              No hay actividades programadas o activas en la agenda vigente.
            </Text>
          </View>
        )}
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

      {/* MODAL DE TOMA DE ASISTENCIA */}
      <TomarAsistenciaModal
        visible={modalAsistenciaVisible}
        actividadId={eventoAgenda?.actividad?.id ?? null}
        onClose={() => setModalAsistenciaVisible(false)}
        onSuccess={() => {
          setModalAsistenciaVisible(false);
          cargarDatos();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "transparent" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 18, paddingBottom: 95, gap: 14 },
  welcomeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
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
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },

  /* HERO CARRUSEL */
  heroCarruselContainer: {
    width: CARD_WIDTH,
    height: HERO_HEIGHT,
    borderRadius: 24,
    overflow: "hidden",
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

  /* BANNER NÓMINA ATLETAS */
  singleMetricCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  metricIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  singleMetricLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  singleMetricTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 2,
  },

  /* CARTA DE EVENTO ACTIVO O PRÓXIMO */
  agendaEventCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
  },
  agendaHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  agendaStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  agendaStatusPillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  verAgendaLink: {
    fontSize: 11.5,
    fontWeight: "bold",
  },
  agendaEventTitle: {
    fontSize: 16,
    fontWeight: "bold",
    lineHeight: 21,
  },
  eventMetaInfoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaItemText: {
    fontSize: 12,
    fontWeight: "500",
  },
  agendaEventDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  btnAsistenciaEvento: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 6,
  },
  btnAsistenciaEventoText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
  },
  sinEventosBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    gap: 6,
  },
  sinEventosTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  sinEventosSub: {
    fontSize: 11.5,
    textAlign: "center",
  },

  /* ACCIONES DE CAMPO */
  sectionHeader: { fontSize: 16, fontWeight: "bold", marginTop: 4 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  verTodoText: { fontSize: 12, fontWeight: "bold" },
  actionsContainer: { gap: 10 },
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
