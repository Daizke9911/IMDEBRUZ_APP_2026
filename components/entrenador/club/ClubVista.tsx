import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Image,
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { api } from "@/services/api";
import {
  ClubApiService,
  ClubData,
  AtletaClubItem,
} from "@/services/club.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh"; // Ajusta la ruta si está en otra carpeta
import VincularAtletaModal from "./VincularAtletaModal";
import ClubSkeleton from "./skeleton/ClubSkeleton";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function ClubVista() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [loading, setLoading] = useState(true);
  const [club, setClub] = useState<ClubData | null>(null);
  const [tabActiva, setTabActiva] = useState<"plantilla" | "ficha">(
    "plantilla",
  );
  const [logoError, setLogoError] = useState(false);
  const [fotoPreviewVisible, setFotoPreviewVisible] = useState(false);

  // Plantilla
  const [atletas, setAtletas] = useState<AtletaClubItem[]>([]);
  const [searchAtleta, setSearchAtleta] = useState("");
  const [loadingAtletas, setLoadingAtletas] = useState(false);

  // Modal Vincular
  const [modalVincularVisible, setModalVincularVisible] = useState(false);

  // Modal Desvincular Confirmación
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [atletaADesvincular, setAtletaADesvincular] =
    useState<AtletaClubItem | null>(null);
  const [desvinculando, setDesvinculando] = useState(false);

  useEffect(() => {
    cargarClub();
  }, []);

  const cargarClub = async () => {
    try {
      setLoading(true);
      setLogoError(false);
      const data = await ClubApiService.obtenerMiClub();
      setClub(data);
      if (data?.id) {
        cargarPlantilla(data.id);
      }
    } catch (error: any) {
      console.warn("Aviso al cargar club:", error?.message);
    } finally {
      setLoading(false);
    }
  };

  const cargarPlantilla = async (clubId: number, query = searchAtleta) => {
    try {
      setLoadingAtletas(true);
      const res = await ClubApiService.obtenerAtletas(clubId, {
        search_atleta: query,
      });
      setAtletas(res);
    } catch (error) {
      console.error("Error al cargar plantilla:", error);
    } finally {
      setLoadingAtletas(false);
    }
  };

  // Acción silenciosa para recargar datos con Pull-to-Refresh
  const recargarTodo = useCallback(async () => {
    try {
      setLogoError(false);
      const data = await ClubApiService.obtenerMiClub();
      setClub(data);
      if (data?.id) {
        const res = await ClubApiService.obtenerAtletas(data.id, {
          search_atleta: searchAtleta,
        });
        setAtletas(res);
      }
    } catch (error: any) {
      console.warn("Error al refrescar club:", error?.message);
    }
  }, [searchAtleta]);

  // Hook personalizado de Pull-To-Refresh
  const { refreshControl } = usePullToRefresh(recargarTodo);

  const handleBuscarAtleta = (text: string) => {
    setSearchAtleta(text);
    if (club?.id) {
      cargarPlantilla(club.id, text);
    }
  };

  const abrirModalDesvincular = (item: AtletaClubItem) => {
    setAtletaADesvincular(item);
    setDeleteModalVisible(true);
  };

  const ejecutarDesvincular = async () => {
    if (!club?.id || !atletaADesvincular) return;
    const atletaIdARetirar = atletaADesvincular.id;
    const nombreCompleto =
      `${atletaADesvincular.persona?.nombre ?? ""} ${atletaADesvincular.persona?.apellido ?? ""}`.trim();

    try {
      setDesvinculando(true);
      await ClubApiService.desvincularAtleta(club.id, atletaIdARetirar);

      // Eliminación optimista inmediata en el estado
      setAtletas((prev) => prev.filter((item) => item.id !== atletaIdARetirar));

      notify.success(
        "Atleta Retirado",
        `${nombreCompleto || "El atleta"} ha sido retirado de este club.`,
      );
      setDeleteModalVisible(false);
      setAtletaADesvincular(null);

      // Sincroniza en background con la API
      cargarPlantilla(club.id, searchAtleta);
    } catch (error: any) {
      const msg =
        error.response?.data?.message ||
        "No se pudo retirar al atleta del club.";
      notify.error("Error", msg);
    } finally {
      setDesvinculando(false);
    }
  };

  const resolverUrlImagen = (url?: string | null) => {
    if (!url) return null;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;

    const baseHost = api.defaults.baseURL
      ? api.defaults.baseURL.replace(/\/api.*$/, "")
      : "";
    const cleanPath = url.startsWith("/") ? url.slice(1) : url;
    const finalStoragePath = cleanPath.startsWith("storage/")
      ? cleanPath
      : `storage/${cleanPath}`;

    return `${baseHost}/${finalStoragePath}`;
  };

  const logoUri = resolverUrlImagen(club?.logo_url);
  const tieneLogoValido = Boolean(logoUri && !logoError);

  if (loading) {
    return <ClubSkeleton />;
  }

  if (!club) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.emptyScrollContainer}
        refreshControl={refreshControl}
      >
        <View
          style={[
            styles.emptyContainer,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons name="shield-outline" size={48} color={colors.subtext} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Sin Club Asignado
          </Text>
          <Text style={[styles.emptySub, { color: colors.subtext }]}>
            Actualmente no tienes una escuela o club deportivo asignado.
            Comunícate con la administración para formalizar tu adscripción.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {/* TARJETA INSTITUCIONAL CABECERA */}
      <View
        style={[
          styles.clubHeaderCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.clubTopRow}>
          <View style={styles.avatarWrapper}>
            <TouchableOpacity
              style={[
                styles.clubIconBg,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => {
                if (tieneLogoValido) setFotoPreviewVisible(true);
              }}
              activeOpacity={tieneLogoValido ? 0.75 : 1}
              disabled={!tieneLogoValido}
            >
              {tieneLogoValido ? (
                <Image
                  source={{ uri: logoUri! }}
                  style={styles.clubLogoImg}
                  resizeMode="cover"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <Ionicons name="shield" size={28} color={colors.primary} />
              )}
            </TouchableOpacity>

            {tieneLogoValido && (
              <TouchableOpacity
                style={[
                  styles.zoomPhotoBadge,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => setFotoPreviewVisible(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="scan-outline" size={11} color="#ffffff" />
              </TouchableOpacity>
            )}
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.clubName, { color: colors.text }]}>
              {club.nombre_escuela}
            </Text>
            <Text style={[styles.clubLegalId, { color: colors.subtext }]}>
              {club.identificador_legal
                ? `Rif / ID: ${club.identificador_legal}`
                : "Registro Deportivo Municipal"}
            </Text>
          </View>
        </View>

        {/* MÉTRICAS RÁPIDAS DEL CLUB */}
        <View style={[styles.metricsRow, { borderTopColor: colors.border }]}>
          <View style={styles.metricItem}>
            <Text style={[styles.metricVal, { color: colors.primary }]}>
              {atletas.length}
            </Text>
            <Text style={[styles.metricLbl, { color: colors.subtext }]}>
              Atletas en Nómina
            </Text>
          </View>

          <View
            style={[styles.metricDivider, { backgroundColor: colors.border }]}
          />

          <View style={styles.metricItem}>
            <Text style={[styles.metricVal, { color: colors.primary }]}>
              {club.disciplinas?.length || 0}
            </Text>
            <Text style={[styles.metricLbl, { color: colors.subtext }]}>
              Disciplinas
            </Text>
          </View>

          <View
            style={[styles.metricDivider, { backgroundColor: colors.border }]}
          />

          <View style={styles.metricItem}>
            <Text style={[styles.metricVal, { color: colors.primary }]}>
              {club.entrenadores?.length || 1}
            </Text>
            <Text style={[styles.metricLbl, { color: colors.subtext }]}>
              Entrenadores
            </Text>
          </View>
        </View>
      </View>

      {/* CONTROL DE PESTAÑAS */}
      <View
        style={[
          styles.segmentedControl,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            tabActiva === "plantilla" && { backgroundColor: colors.primary },
          ]}
          onPress={() => setTabActiva("plantilla")}
        >
          <Ionicons
            name="people"
            size={16}
            color={tabActiva === "plantilla" ? "#ffffff" : colors.subtext}
          />
          <Text
            style={[
              styles.segmentText,
              { color: tabActiva === "plantilla" ? "#ffffff" : colors.text },
            ]}
          >
            Plantilla de Atletas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentBtn,
            tabActiva === "ficha" && { backgroundColor: colors.primary },
          ]}
          onPress={() => setTabActiva("ficha")}
        >
          <Ionicons
            name="information-circle"
            size={16}
            color={tabActiva === "ficha" ? "#ffffff" : colors.subtext}
          />
          <Text
            style={[
              styles.segmentText,
              { color: tabActiva === "ficha" ? "#ffffff" : colors.text },
            ]}
          >
            Ficha Institucional
          </Text>
        </TouchableOpacity>
      </View>

      {/* SECCIÓN 1: PLANTILLA DE ATLETAS */}
      {tabActiva === "plantilla" ? (
        <View style={styles.tabContent}>
          <View style={styles.actionsBar}>
            <View
              style={[
                styles.searchBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="search-outline"
                size={16}
                color={colors.subtext}
              />
              <TextInput
                placeholder="Filtrar atleta..."
                placeholderTextColor={colors.subtext}
                style={[styles.searchInput, { color: colors.text }]}
                value={searchAtleta}
                onChangeText={handleBuscarAtleta}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.addAthleteBtn,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => setModalVincularVisible(true)}
            >
              <Ionicons name="person-add" size={16} color="#ffffff" />
              <Text style={styles.addAthleteBtnText}>Inscribir</Text>
            </TouchableOpacity>
          </View>

          {loadingAtletas ? (
            <View style={styles.atletasList}>
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.atletaCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      opacity: 0.6,
                    },
                  ]}
                >
                  <View style={styles.atletaInfo}>
                    <View
                      style={[
                        styles.skeletonLine,
                        {
                          backgroundColor: isDark ? "#334155" : "#e2e8f0",
                          width: "55%",
                          height: 14,
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.skeletonLine,
                        {
                          backgroundColor: isDark ? "#334155" : "#e2e8f0",
                          width: "35%",
                          height: 11,
                          marginTop: 6,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : atletas.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="people-outline"
                size={36}
                color={colors.subtext}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Sin Atletas en Nómina
              </Text>
              <Text style={[styles.emptySub, { color: colors.subtext }]}>
                {searchAtleta
                  ? "No se encontraron coincidencias para esta búsqueda."
                  : "Presiona 'Inscribir' para incorporar atletas a este club."}
              </Text>
            </View>
          ) : (
            <View style={styles.atletasList}>
              {atletas.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.atletaCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.atletaInfo}>
                    <Text style={[styles.atletaName, { color: colors.text }]}>
                      {item.persona?.nombre} {item.persona?.apellido}
                    </Text>
                    <Text
                      style={[styles.atletaMeta, { color: colors.subtext }]}
                    >
                      {item.persona?.cedula
                        ? `CI: ${item.persona.cedula}`
                        : "Menor sin cédula"}{" "}
                      {item.edad ? `• ${item.edad} años` : ""}
                    </Text>

                    <View style={styles.tagsRow}>
                      {(item.disciplinas || []).map((disc) => (
                        <View
                          key={disc.id}
                          style={[
                            styles.tagPill,
                            { backgroundColor: colors.primarySoft },
                          ]}
                        >
                          <Text
                            style={[
                              styles.tagPillText,
                              { color: colors.primary },
                            ]}
                          >
                            {disc.nombre_disciplina}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.desvincularBtn,
                      { backgroundColor: isDark ? "#450a0a" : "#fee2e2" },
                    ]}
                    onPress={() => abrirModalDesvincular(item)}
                  >
                    <Ionicons name="person-remove" size={16} color="#dc2626" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      ) : (
        /* SECCIÓN 2: FICHA INSTITUCIONAL */
        <View style={styles.tabContent}>
          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.infoCardTitle, { color: colors.text }]}>
              <Ionicons
                name="people-outline"
                size={16}
                color={colors.primary}
              />{" "}
              Cuerpo Técnico ({club.entrenadores?.length || 0})
            </Text>

            {!club.entrenadores || club.entrenadores.length === 0 ? (
              <Text
                style={[
                  styles.infoSubValue,
                  { color: colors.subtext, fontStyle: "italic" },
                ]}
              >
                No hay entrenadores registrados en este club.
              </Text>
            ) : (
              <View style={styles.entrenadoresList}>
                {club.entrenadores.map((ent, idx) => (
                  <View
                    key={ent.id || idx}
                    style={[
                      styles.entrenadorItem,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.entrenadorAvatar,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="person"
                        size={16}
                        color={colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.entrenadorNombre,
                          { color: colors.text },
                        ]}
                      >
                        Prof. {ent.persona?.nombre} {ent.persona?.apellido}
                      </Text>
                      <Text
                        style={[
                          styles.entrenadorMeta,
                          { color: colors.subtext },
                        ]}
                      >
                        {ent.pivot?.rol || "Entrenador"}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.rolBadge,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Text
                        style={[styles.rolBadgeText, { color: colors.primary }]}
                      >
                        {ent.pivot?.rol || "Técnico"}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.infoCardTitle, { color: colors.text }]}>
              <Ionicons
                name="business-outline"
                size={16}
                color={colors.primary}
              />{" "}
              Sede e Instalación
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {club.instalacion?.nombre_instalacion ||
                "Instalación municipal general"}
            </Text>
            <Text style={[styles.infoSubValue, { color: colors.subtext }]}>
              {club.instalacion?.comunidad?.comunidad
                ? `${club.instalacion.comunidad.comunidad} - `
                : ""}
              {club.direccion || "Dirección no especificada"}
            </Text>
          </View>

          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.infoCardTitle, { color: colors.text }]}>
              <Ionicons
                name="trophy-outline"
                size={16}
                color={colors.primary}
              />{" "}
              Disciplinas Oficiales
            </Text>
            <View style={styles.tagsRow}>
              {(club.disciplinas || []).map((disc) => (
                <View
                  key={disc.id}
                  style={[
                    styles.tagPillLarge,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="fitness-outline"
                    size={13}
                    color={colors.primary}
                  />
                  <Text
                    style={[styles.tagPillTextLarge, { color: colors.primary }]}
                  >
                    {disc.nombre_disciplina}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.infoCardTitle, { color: colors.text }]}>
              <Ionicons name="call-outline" size={16} color={colors.primary} />{" "}
              Canales de Contacto
            </Text>
            <Text style={[styles.infoSubValue, { color: colors.text }]}>
              Teléfono: {club.telefono_contacto || "No registrado"}
            </Text>
            <Text style={[styles.infoSubValue, { color: colors.text }]}>
              Correo: {club.correo_contacto || "No registrado"}
            </Text>
          </View>
        </View>
      )}

      {/* MODAL PARA INCORPORAR ATLETA */}
      <VincularAtletaModal
        visible={modalVincularVisible}
        clubId={club.id}
        onClose={() => setModalVincularVisible(false)}
        onSuccess={() => cargarPlantilla(club.id, searchAtleta)}
      />

      {/* MODAL DE CONFIRMACIÓN DE DESVINCULACIÓN */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !desvinculando && setDeleteModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.confirmDialog,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.warningCircle}>
              <Ionicons name="person-remove" size={28} color="#dc2626" />
            </View>

            <Text style={[styles.confirmTitle, { color: colors.text }]}>
              ¿Retirar del Club?
            </Text>

            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              ¿Deseas desvincular a{" "}
              <Text style={{ fontWeight: "bold", color: colors.text }}>
                {atletaADesvincular?.persona?.nombre}{" "}
                {atletaADesvincular?.persona?.apellido}
              </Text>{" "}
              de este club? Su expediente general seguirá existiendo en el
              sistema.
            </Text>

            <View style={styles.confirmButtonsRow}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setDeleteModalVisible(false)}
                disabled={desvinculando}
              >
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={ejecutarDesvincular}
                disabled={desvinculando}
              >
                {desvinculando ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={15} color="#ffffff" />
                    <Text style={styles.deleteBtnText}>Sí, Retirar</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL PREVISUALIZACIÓN DE LOGO */}
      <Modal
        visible={fotoPreviewVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFotoPreviewVisible(false)}
      >
        <View style={styles.previewOverlay}>
          <TouchableOpacity
            style={styles.previewBackdrop}
            activeOpacity={1}
            onPress={() => setFotoPreviewVisible(false)}
          />

          <View style={styles.previewContent}>
            <View style={styles.previewHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewNombre} numberOfLines={1}>
                  {club.nombre_escuela}
                </Text>
                <Text style={styles.previewSub}>
                  Escudo / Logo Institucional
                </Text>
              </View>
              <TouchableOpacity
                style={styles.previewCloseBtn}
                onPress={() => setFotoPreviewVisible(false)}
              >
                <Ionicons name="close" size={22} color="#ffffff" />
              </TouchableOpacity>
            </View>

            {logoUri && (
              <Image
                source={{ uri: logoUri }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  scrollContent: { paddingBottom: 40 },
  emptyScrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  emptyContainer: {
    padding: 30,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
    marginVertical: 20,
  },
  emptyTitle: { fontSize: 16, fontWeight: "bold" },
  emptySub: { fontSize: 12.5, textAlign: "center", lineHeight: 18 },
  clubHeaderCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
  },
  clubTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarWrapper: {
    position: "relative",
  },
  clubIconBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  zoomPhotoBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#ffffff",
    elevation: 3,
  },
  clubLogoImg: {
    width: "100%",
    height: "100%",
  },
  clubName: { fontSize: 17, fontWeight: "bold" },
  clubLegalId: { fontSize: 12, marginTop: 2 },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },
  metricItem: { alignItems: "center" },
  metricVal: { fontSize: 17, fontWeight: "bold" },
  metricLbl: { fontSize: 10.5, marginTop: 2 },
  metricDivider: { width: 1, height: 26 },
  segmentedControl: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 14,
    padding: 3,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 11,
  },
  segmentText: { fontSize: 12, fontWeight: "bold" },
  tabContent: { gap: 10 },
  actionsBar: { flexDirection: "row", gap: 8, marginBottom: 4 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 12.5 },
  addAthleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    borderRadius: 12,
    height: 42,
  },
  addAthleteBtnText: { color: "#ffffff", fontWeight: "bold", fontSize: 12.5 },
  emptyCard: {
    padding: 30,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  atletasList: { gap: 10, paddingBottom: 20 },
  atletaCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  atletaInfo: { flex: 1, marginRight: 8 },
  atletaName: { fontSize: 14, fontWeight: "bold" },
  atletaMeta: { fontSize: 11.5, marginTop: 2 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 6 },
  tagPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  tagPillText: { fontSize: 9.5, fontWeight: "700" },
  desvincularBtn: {
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  skeletonLine: {
    borderRadius: 6,
  },
  infoCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  infoCardTitle: { fontSize: 13.5, fontWeight: "bold", marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: "700" },
  infoSubValue: { fontSize: 12, lineHeight: 18 },
  entrenadoresList: { gap: 8, marginTop: 6 },
  entrenadorItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  entrenadorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  entrenadorNombre: { fontSize: 13, fontWeight: "bold" },
  entrenadorMeta: { fontSize: 11.5, marginTop: 1 },
  rolBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  rolBadgeText: { fontSize: 10, fontWeight: "700" },
  tagPillLarge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  tagPillTextLarge: { fontSize: 11.5, fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },
  confirmDialog: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
  },
  warningCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fee2e2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  confirmTitle: { fontSize: 17, fontWeight: "bold", marginBottom: 8 },
  confirmMessage: {
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 20,
  },
  confirmButtonsRow: { flexDirection: "row", gap: 10, width: "100%" },
  cancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: { fontSize: 13, fontWeight: "700" },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#dc2626",
    paddingVertical: 11,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  deleteBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "bold" },
  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  previewBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  previewContent: {
    width: "100%",
    maxHeight: "85%",
    alignItems: "center",
    zIndex: 10,
  },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  previewNombre: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  previewSub: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 2,
  },
  previewCloseBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  previewImage: {
    width: "100%",
    height: SCREEN_HEIGHT * 0.55,
    borderRadius: 18,
  },
});
