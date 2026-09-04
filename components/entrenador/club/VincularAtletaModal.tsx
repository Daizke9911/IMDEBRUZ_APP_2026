import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { ClubApiService, AtletaDisponibleItem } from "@/services/club.service";

interface Props {
  visible: boolean;
  clubId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function VincularAtletaModal({
  visible,
  clubId,
  onClose,
  onSuccess,
}: Props) {
  const { colors } = useTheme();
  const notify = useAlert();

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [vinculandoId, setVinculandoId] = useState<number | null>(null);
  const [candidatos, setCandidatos] = useState<AtletaDisponibleItem[]>([]);

  useEffect(() => {
    if (visible && clubId) {
      cargarDisponibles();
    } else {
      setSearch("");
      setCandidatos([]);
    }
  }, [visible, clubId]);

  const cargarDisponibles = async (query = search) => {
    try {
      setLoading(true);
      const data = await ClubApiService.obtenerAtletasDisponibles(
        clubId,
        query,
      );
      setCandidatos(data);
    } catch (error) {
      console.error("Error al cargar atletas candidatos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuscar = (text: string) => {
    setSearch(text);
    cargarDisponibles(text);
  };

  const handleVincular = async (atletaId: number, nombreCompleto: string) => {
    try {
      setVinculandoId(atletaId);
      await ClubApiService.vincularAtleta(clubId, atletaId);
      notify.success(
        "Atleta Incorporado",
        `${nombreCompleto} ahora forma parte de la nómina del club.`,
      );
      onSuccess();
      onClose();
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo incorporar al atleta.";
      notify.error("Error", msg);
    } finally {
      setVinculandoId(null);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* TIRADOR */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          {/* CABECERA */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>
                Incorporar Atleta al Club
              </Text>
              <Text style={[styles.subtitle, { color: colors.subtext }]}>
                Selecciona a los atletas disponibles en el sistema
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
            >
              <Ionicons name="close" size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          {/* BUSCADOR */}
          <View style={styles.searchContainer}>
            <View
              style={[
                styles.searchBox,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name="search-outline"
                size={17}
                color={colors.subtext}
              />
              <TextInput
                placeholder="Buscar por nombre o cédula..."
                placeholderTextColor={colors.subtext}
                style={[styles.searchInput, { color: colors.text }]}
                value={search}
                onChangeText={handleBuscar}
              />
              {search ? (
                <TouchableOpacity onPress={() => handleBuscar("")}>
                  <Ionicons
                    name="close-circle"
                    size={16}
                    color={colors.subtext}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {/* LISTADO DE CANDIDATOS */}
          {loading ? (
            <View style={styles.centerLoading}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.subtext }]}>
                Buscando atletas disponibles...
              </Text>
            </View>
          ) : candidatos.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="people-outline"
                size={40}
                color={colors.subtext}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Sin Atletas Pendientes
              </Text>
              <Text style={[styles.emptySub, { color: colors.subtext }]}>
                Todos los atletas disponibles ya forman parte de este club o no
                coinciden con la búsqueda.
              </Text>
            </View>
          ) : (
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {candidatos.map((item) => {
                const atletaIdTarget = item.atleta?.id || item.id;
                const estaVinculando = vinculandoId === atletaIdTarget;

                return (
                  <View
                    key={item.id}
                    style={[
                      styles.candidateCard,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.candidateInfo}>
                      <Text
                        style={[styles.candidateName, { color: colors.text }]}
                      >
                        {item.nombre} {item.apellido}
                      </Text>
                      <Text
                        style={[
                          styles.candidateMeta,
                          { color: colors.subtext },
                        ]}
                      >
                        {item.cedula
                          ? `C.I. ${item.cedula}`
                          : "Menor sin cédula"}
                      </Text>

                      {/* DISCIPLINAS DEL ATLETA */}
                      <View style={styles.tagsRow}>
                        {(item.atleta?.disciplinas || []).map((disc) => (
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
                        styles.addBtn,
                        { backgroundColor: colors.primary },
                      ]}
                      onPress={() =>
                        handleVincular(
                          atletaIdTarget,
                          `${item.nombre} ${item.apellido}`,
                        )
                      }
                      disabled={estaVinculando}
                    >
                      {estaVinculando ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                      ) : (
                        <>
                          <Ionicons name="add" size={16} color="#ffffff" />
                          <Text style={styles.addBtnText}>Inscribir</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    height: "85%",
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 16, fontWeight: "bold" },
  subtitle: { fontSize: 11.5, marginTop: 1 },
  closeBtn: { padding: 6, borderRadius: 8 },
  searchContainer: { paddingHorizontal: 18, paddingTop: 14 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 13 },
  scroll: { flex: 1 },
  scrollContent: { padding: 18, gap: 10, paddingBottom: 25 },
  centerLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: { fontSize: 13, fontWeight: "500" },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: "bold" },
  emptySub: { fontSize: 12, textAlign: "center", lineHeight: 18 },
  candidateCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  candidateInfo: { flex: 1, marginRight: 10 },
  candidateName: { fontSize: 14, fontWeight: "bold" },
  candidateMeta: { fontSize: 12, marginTop: 2 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 6 },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagPillText: { fontSize: 10, fontWeight: "700" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: "#ffffff", fontSize: 12, fontWeight: "bold" },
});
