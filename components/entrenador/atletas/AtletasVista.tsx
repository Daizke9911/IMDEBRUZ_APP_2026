import { useAlert } from "@/context/AlertContext";
import { useTheme } from "@/context/ThemeContext";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { AtletaApiService, AtletaItem } from "@/services/atleta.service";
import { descargarYCompartirPdf } from "@/utils/pdfDownloader";
import { Ionicons } from "@expo/vector-icons";
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AtletaDetalleModal from "./AtletaDetalleModal";
import AtletaFormModal from "./AtletaFormModal";
import AtletasSkeleton from "./skeleton/AtletasSkeleton";

export default function AtletasView() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [loading, setLoading] = useState(true);
  const [atletas, setAtletas] = useState<AtletaItem[]>([]);
  const [search, setSearch] = useState("");

  // Paginación
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Modales
  const [detalleVisible, setDetalleVisible] = useState(false);
  const [atletaSeleccionado, setAtletaSeleccionado] =
    useState<AtletaItem | null>(null);

  const [formVisible, setFormVisible] = useState(false);
  const [atletaAEditar, setAtletaAEditar] = useState<AtletaItem | null>(null);

  // Modales de eliminación
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [clubModalVisible, setClubModalVisible] = useState(false);
  const [atletaAEliminar, setAtletaAEliminar] = useState<AtletaItem | null>(
    null,
  );
  const [eliminando, setEliminando] = useState(false);

  // Estados de descarga PDF
  const [descargandoNomina, setDescargandoNomina] = useState(false);
  const [descargandoExpedienteId, setDescargandoExpedienteId] = useState<
    number | null
  >(null);

  useEffect(() => {
    cargarAtletas();
  }, []);

  const cargarAtletas = async (
    query = search,
    pagina = page,
    silencioso = false,
  ) => {
    try {
      if (!silencioso) setLoading(true);
      const res = await AtletaApiService.listar({
        search: query,
        page: pagina,
        perPage: 15,
      });

      setAtletas(res?.data || []);
      setPage(res?.current_page || 1);
      setLastPage(res?.last_page || 1);
      setTotal(res?.total || 0);
    } catch (error) {
      console.error("Error al obtener atletas:", error);
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  // Pull to refresh silencioso: recarga la página 1 sin desmontar la lista
  const recargarSilencioso = useCallback(async () => {
    await cargarAtletas(search, 1, true);
  }, [search]);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  const handleBuscar = (texto: string) => {
    setSearch(texto);
    cargarAtletas(texto, 1);
  };

  const abrirModalEliminar = (atleta: AtletaItem) => {
    setAtletaAEliminar(atleta);
    setDeleteModalVisible(true);
  };

  // FUNCIÓN DE REDIRECCIÓN A LA VISTA DE ESTADÍSTICAS DE MOTIVACIÓN
  const irAEstadisticasAtleta = (atleta: AtletaItem) => {
    router.push({
      pathname: '/(panel)/estadisticas', // <-- Apuntando directo a estadisticas.tsx
      params: {
        atletaId: atleta.id,
        atletaNombre: `${atleta.nombre} ${atleta.apellido}`,
      },
    });
  };

  const ejecutarEliminar = async (removerClub: boolean = false) => {
    if (!atletaAEliminar) return;
    try {
      setEliminando(true);
      await AtletaApiService.eliminar(atletaAEliminar.id, removerClub);
      notify.success(
        "Atleta Archivado",
        removerClub
          ? "El expediente fue archivado y desvinculado del club."
          : "El expediente fue retirado del directorio activo.",
      );
      setDeleteModalVisible(false);
      setClubModalVisible(false);
      setAtletaAEliminar(null);

      const nuevaPagina = atletas.length === 1 && page > 1 ? page - 1 : page;
      cargarAtletas(search, nuevaPagina);
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo archivar el expediente.";
      notify.error("Error al eliminar", msg);
    } finally {
      setEliminando(false);
    }
  };

  const handleConfirmarEliminacion = () => {
    if (!atletaAEliminar) return;

    if (atletaAEliminar.club_vinculado) {
      setDeleteModalVisible(false);
      setClubModalVisible(true);
    } else {
      ejecutarEliminar(false);
    }
  };

  const handleDescargarNomina = async () => {
    try {
      setDescargandoNomina(true);
      await descargarYCompartirPdf(
        "/personas/atletas/reportes/nomina-pdf",
        `nomina_atletas_${Date.now()}.pdf`,
      );
      notify.success(
        "Nómina Descargada",
        "El padrón general de atletas fue generado con éxito.",
      );
    } catch (error: any) {
      notify.error(
        "Error al descargar",
        error.message || "No se pudo generar el reporte general.",
      );
    } finally {
      setDescargandoNomina(false);
    }
  };

  const handleDescargarExpediente = async (
    atletaId: number,
    nombreCompleto: string,
  ) => {
    try {
      setDescargandoExpedienteId(atletaId);
      await descargarYCompartirPdf(
        `/personas/atletas/${atletaId}/reportes/expediente-pdf`,
        `expediente_${atletaId}_${Date.now()}.pdf`,
      );
      notify.success(
        "Expediente Descargado",
        `Expediente integral de ${nombreCompleto} generado.`,
      );
    } catch (error: any) {
      notify.error(
        "Error al descargar",
        error.message || "No se pudo generar el expediente en PDF.",
      );
    } finally {
      setDescargandoExpedienteId(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* BARRA SUPERIOR: BUSCADOR, BOTÓN PDF Y BOTÓN NUEVO */}
      <View style={styles.topBar}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={17} color={colors.subtext} />
          <TextInput
            placeholder="Buscar por nombre o cédula..."
            placeholderTextColor={colors.subtext}
            style={[styles.searchInput, { color: colors.text }]}
            value={search}
            onChangeText={handleBuscar}
          />
          {search ? (
            <TouchableOpacity onPress={() => handleBuscar("")}>
              <Ionicons name="close-circle" size={16} color={colors.subtext} />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          style={[
            styles.pdfHeaderBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={handleDescargarNomina}
          disabled={descargandoNomina}
          activeOpacity={0.7}
        >
          {descargandoNomina ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <>
              <Ionicons
                name="document-text-outline"
                size={17}
                color={colors.primary}
              />
              <Text style={[styles.pdfHeaderBtnText, { color: colors.text }]}>
                PDF
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
          onPress={() => {
            setAtletaAEditar(null);
            setFormVisible(true);
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={18} color="#ffffff" />
          <Text style={styles.createBtnText}>Nuevo</Text>
        </TouchableOpacity>
      </View>

      {/* ÁREA DE CONTENIDO CON PULL TO REFRESH */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContentArea}
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
      >
        {loading ? (
          <AtletasSkeleton />
        ) : atletas.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Ionicons name="people-outline" size={40} color={colors.subtext} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Sin Atletas Registrados
            </Text>
            <Text style={[styles.emptySub, { color: colors.subtext }]}>
              {search
                ? "No se encontraron coincidencias para esta búsqueda."
                : "Desliza hacia abajo para refrescar o registra a un atleta."}
            </Text>
          </View>
        ) : (
          <View style={styles.listContent}>
            {atletas.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.nameBlock}>
                    <Text style={[styles.cardName, { color: colors.text }]}>
                      {item.nombre} {item.apellido}
                    </Text>
                    <Text style={[styles.cardId, { color: colors.subtext }]}>
                      {item.cedula
                        ? `CI: ${item.cedula}`
                        : "Menor de edad (Sin CI)"}{" "}
                      • {item.edad} años
                    </Text>
                  </View>

                  {item.atleta?.disciplinas?.[0] && (
                    <View
                      style={[
                        styles.discBadge,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.discBadgeText,
                          { color: colors.primary },
                        ]}
                      >
                        {item.atleta.disciplinas[0].nombre_disciplina}
                      </Text>
                    </View>
                  )}
                </View>

                {/* CONTACTO RÁPIDO */}
                <View style={styles.contactRow}>
                  <Ionicons
                    name="call-outline"
                    size={13}
                    color={colors.subtext}
                  />
                  <Text style={[styles.contactText, { color: colors.subtext }]}>
                    {item.telefono_movil || "Sin teléfono registrado"}
                  </Text>
                </View>

                {/* BOTONERA DE ACCIONES */}
                <View
                  style={[styles.actionsRow, { borderTopColor: colors.border }]}
                >
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: colors.inputBg },
                    ]}
                    onPress={() => {
                      setAtletaSeleccionado(item);
                      setDetalleVisible(true);
                    }}
                  >
                    <Ionicons
                      name="eye-outline"
                      size={14}
                      color={colors.primary}
                    />
                    <Text
                      style={[styles.actionBtnText, { color: colors.primary }]}
                    >
                      Expediente
                    </Text>
                  </TouchableOpacity>

                  {/* BOTÓN DE ESTADÍSTICAS DE MOTIVACIÓN */}
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: colors.inputBg },
                    ]}
                    onPress={() => irAEstadisticasAtleta(item)}
                  >
                    <Ionicons
                      name="stats-chart-outline"
                      size={14}
                      color="#10b981"
                    />
                    <Text
                      style={[styles.actionBtnText, { color: "#10b981" }]}
                    >
                      Motivación
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: colors.inputBg },
                    ]}
                    onPress={() => {
                      setAtletaAEditar(item);
                      setFormVisible(true);
                    }}
                  >
                    <Ionicons
                      name="create-outline"
                      size={14}
                      color={colors.text}
                    />
                    <Text
                      style={[styles.actionBtnText, { color: colors.text }]}
                    >
                      Editar
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: colors.inputBg },
                    ]}
                    onPress={() =>
                      handleDescargarExpediente(
                        item.id,
                        `${item.nombre} ${item.apellido}`,
                      )
                    }
                    disabled={descargandoExpedienteId === item.id}
                  >
                    {descargandoExpedienteId === item.id ? (
                      <ActivityIndicator size="small" color="#d97706" />
                    ) : (
                      <>
                        <Ionicons
                          name="document-outline"
                          size={14}
                          color="#d97706"
                        />
                        <Text
                          style={[styles.actionBtnText, { color: "#d97706" }]}
                        >
                          PDF
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionBtnDelete,
                      { backgroundColor: isDark ? "#450a0a" : "#fef2f2" },
                    ]}
                    onPress={() => abrirModalEliminar(item)}
                  >
                    <Ionicons name="trash-outline" size={15} color="#dc2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* BARRA DE PAGINACIÓN */}
            {lastPage > 1 && (
              <View
                style={[
                  styles.paginationRow,
                  { borderTopColor: colors.border },
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.pageBtn,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                    page <= 1 && { opacity: 0.4 },
                  ]}
                  onPress={() => cargarAtletas(search, page - 1)}
                  disabled={page <= 1 || loading}
                  activeOpacity={0.7}
                >
                  <Ionicons name="chevron-back" size={16} color={colors.text} />
                  <Text style={[styles.pageBtnText, { color: colors.text }]}>
                    Anterior
                  </Text>
                </TouchableOpacity>

                <View style={styles.pageInfoContainer}>
                  <Text style={[styles.pageInfoText, { color: colors.text }]}>
                    Pág.{" "}
                    <Text style={{ fontWeight: "bold", color: colors.primary }}>
                      {page}
                    </Text>{" "}
                    de {lastPage}
                  </Text>
                  <Text
                    style={[styles.pageTotalText, { color: colors.subtext }]}
                  >
                    {total} atletas
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.pageBtn,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                    page >= lastPage && { opacity: 0.4 },
                  ]}
                  onPress={() => cargarAtletas(search, page + 1)}
                  disabled={page >= lastPage || loading}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.pageBtnText, { color: colors.text }]}>
                    Siguiente
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.text}
                  />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* MODAL EXPEDIENTE COMPLETO */}
      {detalleVisible && (
        <AtletaDetalleModal
          visible={detalleVisible}
          atleta={atletaSeleccionado}
          onClose={() => {
            setDetalleVisible(false);
            setAtletaSeleccionado(null);
          }}
          onEdit={(atl) => {
            setDetalleVisible(false);
            setAtletaAEditar(atl);
            setFormVisible(true);
          }}
        />
      )}

      {/* MODAL FORMULARIO (CREAR/EDITAR) */}
      {formVisible && (
        <AtletaFormModal
          visible={formVisible}
          atletaAEditar={atletaAEditar}
          onClose={() => {
            setFormVisible(false);
            setAtletaAEditar(null);
          }}
          onSuccess={() => cargarAtletas(search, page)}
        />
      )}

      {/* MODAL 1: CONFIRMACIÓN DE ELIMINACIÓN GENERAL */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !eliminando && setDeleteModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.confirmDialog,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.warningCircle}>
              <Ionicons name="trash-bin" size={30} color="#dc2626" />
            </View>

            <Text style={[styles.confirmTitle, { color: colors.text }]}>
              ¿Archivar Expediente?
            </Text>

            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              Estás a punto de retirar de la nómina activa a{" "}
              <Text style={{ fontWeight: "bold", color: colors.text }}>
                {atletaAEliminar
                  ? `${atletaAEliminar.nombre} ${atletaAEliminar.apellido}`
                  : "este atleta"}
              </Text>
              . Su historial y registros biomédicos quedarán archivados.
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
                disabled={eliminando}
              >
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleConfirmarEliminacion}
                disabled={eliminando}
              >
                {eliminando ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={16} color="#ffffff" />
                    <Text style={styles.deleteBtnText}>Sí, Archivar</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: CONFIRMACIÓN DE DESVINCULACIÓN DEL CLUB */}
      <Modal
        visible={clubModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!eliminando) {
            setClubModalVisible(false);
            setAtletaAEliminar(null);
          }
        }}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.confirmDialog,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.warningCircle,
                { backgroundColor: isDark ? "#3b1e08" : "#fef3c7" },
              ]}
            >
              <Ionicons name="shield-outline" size={28} color="#d97706" />
            </View>

            <Text style={[styles.confirmTitle, { color: colors.text }]}>
              ¿Remover también del Club?
            </Text>

            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              El atleta{" "}
              <Text style={{ fontWeight: "bold", color: colors.text }}>
                {atletaAEliminar
                  ? `${atletaAEliminar.nombre} ${atletaAEliminar.apellido} `
                  : ""}
              </Text>
              está registrado en tu club{" "}
              <Text style={{ fontWeight: "bold", color: colors.primary }}>
                "{atletaAEliminar?.club_vinculado?.nombre}"
              </Text>
              .{"\n\n"}¿Deseas desvincularlo también del club deportivo o solo
              archivar su expediente de entrenador?
            </Text>

            <View style={styles.verticalActionsCol}>
              <TouchableOpacity
                style={styles.deleteBtnFull}
                onPress={() => ejecutarEliminar(true)}
                disabled={eliminando}
              >
                {eliminando ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={16} color="#ffffff" />
                    <Text style={styles.deleteBtnText}>
                      Sí, Remover del Club y Archivar
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.secondaryActionBtn,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => ejecutarEliminar(false)}
                disabled={eliminando}
              >
                <Ionicons
                  name="archive-outline"
                  size={16}
                  color={colors.text}
                />
                <Text
                  style={[styles.secondaryActionText, { color: colors.text }]}
                >
                  Solo Archivar de mi Nómina
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelLinkBtn}
                onPress={() => {
                  setClubModalVisible(false);
                  setAtletaAEliminar(null);
                }}
                disabled={eliminando}
              >
                <Text
                  style={[styles.cancelLinkText, { color: colors.subtext }]}
                >
                  Cancelar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  topBar: { flexDirection: "row", gap: 8, marginBottom: 12 },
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
  searchInput: { flex: 1, fontSize: 13 },
  pdfHeaderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    height: 42,
    borderWidth: 1,
  },
  pdfHeaderBtnText: {
    fontWeight: "bold",
    fontSize: 13,
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    borderRadius: 12,
    height: 42,
  },
  createBtnText: { color: "#ffffff", fontWeight: "bold", fontSize: 13 },
  scrollArea: {
    flex: 1,
    width: "100%",
  },
  scrollContentArea: {
    flexGrow: 1,
    paddingBottom: 25,
  },
  listContent: { gap: 10 },
  emptyCard: {
    padding: 30,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: "auto",
  },
  emptyTitle: { fontSize: 15, fontWeight: "bold", marginTop: 8 },
  emptySub: { fontSize: 12, textAlign: "center", marginTop: 3 },
  card: { padding: 14, borderRadius: 16, borderWidth: 1 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  nameBlock: { flex: 1 },
  cardName: { fontSize: 14.5, fontWeight: "bold" },
  cardId: { fontSize: 11.5, marginTop: 2 },
  discBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  discBadgeText: { fontSize: 10.5, fontWeight: "700" },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
  },
  contactText: { fontSize: 11.5 },
  actionsRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  actionBtnDelete: {
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  actionBtnText: { fontSize: 11.5, fontWeight: "700" },
  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    marginTop: 6,
    borderTopWidth: 1,
  },
  pageBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  pageBtnText: {
    fontSize: 12,
    fontWeight: "600",
  },
  pageInfoContainer: {
    alignItems: "center",
  },
  pageInfoText: {
    fontSize: 12,
  },
  pageTotalText: {
    fontSize: 10.5,
    marginTop: 1,
  },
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
    width: 60,
    height: 60,
    borderRadius: 30,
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
  verticalActionsCol: {
    width: "100%",
    gap: 9,
  },
  deleteBtnFull: {
    width: "100%",
    backgroundColor: "#dc2626",
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secondaryActionBtn: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secondaryActionText: {
    fontSize: 13,
    fontWeight: "700",
  },
  cancelLinkBtn: {
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelLinkText: {
    fontSize: 13,
    fontWeight: "600",
  },
});