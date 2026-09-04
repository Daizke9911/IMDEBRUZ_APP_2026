import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { AtletaApiService, AtletaItem } from "@/services/atleta.service";
import AtletaDetalleModal from "./AtletaDetalleModal";
import AtletaFormModal from "./AtletaFormModal";

export default function AtletasView() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [loading, setLoading] = useState(true);
  const [atletas, setAtletas] = useState<AtletaItem[]>([]);
  const [search, setSearch] = useState("");

  // Modales
  const [detalleVisible, setDetalleVisible] = useState(false);
  const [atletaSeleccionado, setAtletaSeleccionado] =
    useState<AtletaItem | null>(null);

  const [formVisible, setFormVisible] = useState(false);
  const [atletaAEditar, setAtletaAEditar] = useState<AtletaItem | null>(null);

  // Modal de confirmación de eliminación
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [atletaAEliminar, setAtletaAEliminar] = useState<AtletaItem | null>(
    null,
  );
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    cargarAtletas();
  }, []);

  const cargarAtletas = async (query = search) => {
    try {
      setLoading(true);
      const res = await AtletaApiService.listar({ search: query, perPage: 50 });
      setAtletas(res?.data || []);
    } catch (error) {
      console.error("Error al obtener atletas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuscar = (texto: string) => {
    setSearch(texto);
    cargarAtletas(texto);
  };

  const abrirModalEliminar = (atleta: AtletaItem) => {
    setAtletaAEliminar(atleta);
    setDeleteModalVisible(true);
  };

  const ejecutarEliminar = async () => {
    if (!atletaAEliminar) return;
    try {
      setEliminando(true);
      await AtletaApiService.eliminar(atletaAEliminar.id);
      notify.success(
        "Atleta Archivado",
        "El expediente fue retirado del directorio activo.",
      );
      setDeleteModalVisible(false);
      setAtletaAEliminar(null);
      cargarAtletas(search);
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo archivar el expediente.";
      notify.error("Error al eliminar", msg);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* BARRA SUPERIOR: BUSCADOR Y BOTÓN NUEVO */}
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
          style={[styles.createBtn, { backgroundColor: colors.primary }]}
          onPress={() => {
            setAtletaAEditar(null);
            setFormVisible(true);
          }}
        >
          <Ionicons name="add" size={18} color="#ffffff" />
          <Text style={styles.createBtnText}>Nuevo</Text>
        </TouchableOpacity>
      </View>

      {/* LISTADO ESTÁTICO SEGURO */}
      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.subtext }]}>
            Cargando nómina de atletas...
          </Text>
        </View>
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
              : "Comienza registrando a tus atletas de campo."}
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
                      style={[styles.discBadgeText, { color: colors.primary }]}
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
                    size={15}
                    color={colors.primary}
                  />
                  <Text
                    style={[styles.actionBtnText, { color: colors.primary }]}
                  >
                    Expediente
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
                    size={15}
                    color={colors.text}
                  />
                  <Text style={[styles.actionBtnText, { color: colors.text }]}>
                    Editar
                  </Text>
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
        </View>
      )}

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
          onSuccess={() => cargarAtletas(search)}
        />
      )}

      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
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
                onPress={ejecutarEliminar}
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
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    borderRadius: 12,
    height: 42,
  },
  createBtnText: { color: "#ffffff", fontWeight: "bold", fontSize: 13 },
  centerLoading: { paddingVertical: 60, alignItems: "center" },
  loadingText: { fontSize: 12.5, marginTop: 10 },
  listContent: { gap: 10, paddingBottom: 20 },
  emptyCard: {
    padding: 30,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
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
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 7,
    borderRadius: 8,
  },
  actionBtnDelete: {
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  actionBtnText: { fontSize: 12, fontWeight: "700" },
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
});
