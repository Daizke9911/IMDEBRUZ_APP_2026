import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import {
  AgendaService,
  AtletaAsistenciaForm,
  FormularioAsistenciaData,
} from "@/services/agenda.service";

interface TomarAsistenciaModalProps {
  visible: boolean;
  actividadId: number | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TomarAsistenciaModal({
  visible,
  actividadId,
  onClose,
  onSuccess,
}: TomarAsistenciaModalProps) {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [formData, setFormData] = useState<FormularioAsistenciaData | null>(
    null,
  );
  const [cantidadExternos, setCantidadExternos] = useState<number>(0);
  const [atletasList, setAtletasList] = useState<AtletaAsistenciaForm[]>([]);

  useEffect(() => {
    if (visible && actividadId) {
      cargarFormulario(actividadId);
    }
  }, [visible, actividadId]);

  const cargarFormulario = async (id: number) => {
    try {
      setLoading(true);
      const data = await AgendaService.getFormularioAsistencia(id);
      setFormData(data);
      setCantidadExternos(data.cantidad_externos || 0);
      setAtletasList(
        (data.atletas || []).map((a) => ({
          ...a,
          estatus: a.estatus || "Ausente", // Respaldo por defecto en Ausente
        })),
      );
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo cargar la planilla.";
      notify.error("Error", msg);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const marcarTodosAusentes = () => {
    setAtletasList((prev) =>
      prev.map((a) => ({
        ...a,
        estatus: "Ausente",
        nota_justificacion: null,
      })),
    );
  };

  const cambiarEstatusAtleta = (
    index: number,
    nuevoEstatus: "Presente" | "Ausente" | "Justificado",
  ) => {
    setAtletasList((prev) => {
      const copy = [...prev];
      copy[index].estatus = nuevoEstatus;
      if (nuevoEstatus !== "Justificado") {
        copy[index].nota_justificacion = null;
      }
      return copy;
    });
  };

  const cambiarNotaJustificacion = (index: number, texto: string) => {
    setAtletasList((prev) => {
      const copy = [...prev];
      copy[index].nota_justificacion = texto;
      return copy;
    });
  };

  const marcarTodosPresentes = () => {
    setAtletasList((prev) =>
      prev.map((a) => ({
        ...a,
        estatus: "Presente",
        nota_justificacion: null,
      })),
    );
  };

  const handleGuardar = async () => {
    if (!actividadId) return;

    try {
      setGuardando(true);
      await AgendaService.guardarAsistencia(actividadId, {
        cantidad_externos: Number(cantidadExternos) || 0,
        atletas: atletasList.map((a) => ({
          atleta_id: a.atleta_id,
          estatus: a.estatus,
          nota_justificacion: a.nota_justificacion,
        })),
      });

      notify.success(
        "¡Asistencia Guardada!",
        "El pase de lista ha sido registrado correctamente.",
      );
      onSuccess();
      onClose();
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo registrar la asistencia.";
      notify.error("Error al guardar", msg);
    } finally {
      setGuardando(false);
    }
  };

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
            styles.modalContainer,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* ENCABEZADO */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.headerTitle, { color: colors.text }]}
                numberOfLines={1}
              >
                Toma de Asistencia
              </Text>
              <Text
                style={[styles.headerSub, { color: colors.subtext }]}
                numberOfLines={1}
              >
                {formData?.actividad.titulo || "Cargando..."}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={guardando}
              style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
            >
              <Ionicons name="close" size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.subtext }]}>
                Cargando nómina deportiva...
              </Text>
            </View>
          ) : (
            <>
              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {/* PANEL SUPERIOR: DISCIPLINA Y PERSONAS EXTERNAS */}
                <View
                  style={[
                    styles.metaCard,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.metaRow}>
                    <Text style={[styles.metaLabel, { color: colors.subtext }]}>
                      Disciplina:
                    </Text>
                    <Text style={[styles.metaValue, { color: colors.primary }]}>
                      {formData?.entrenador.disciplina}
                    </Text>
                  </View>

                  <View style={styles.counterRow}>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.counterTitle, { color: colors.text }]}
                      >
                        Público / Externos
                      </Text>
                      <Text
                        style={[styles.counterSub, { color: colors.subtext }]}
                      >
                        Padres, acompañantes o invitados
                      </Text>
                    </View>

                    <View style={styles.counterControls}>
                      <TouchableOpacity
                        style={[
                          styles.counterBtn,
                          {
                            backgroundColor: colors.card,
                            borderColor: colors.border,
                          },
                        ]}
                        onPress={() =>
                          setCantidadExternos(Math.max(0, cantidadExternos - 1))
                        }
                      >
                        <Ionicons name="remove" size={18} color={colors.text} />
                      </TouchableOpacity>

                      <TextInput
                        keyboardType="numeric"
                        value={String(cantidadExternos)}
                        onChangeText={(txt) =>
                          setCantidadExternos(
                            Number(txt.replace(/[^0-9]/g, "")),
                          )
                        }
                        style={[
                          styles.counterInput,
                          {
                            backgroundColor: colors.card,
                            borderColor: colors.border,
                            color: colors.text,
                          },
                        ]}
                      />

                      <TouchableOpacity
                        style={[
                          styles.counterBtn,
                          {
                            backgroundColor: colors.card,
                            borderColor: colors.border,
                          },
                        ]}
                        onPress={() =>
                          setCantidadExternos(cantidadExternos + 1)
                        }
                      >
                        <Ionicons name="add" size={18} color={colors.text} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* ACCIÓN RÁPIDA */}
                <View style={styles.quickBar}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Nómina ({atletasList.length} Atletas)
                  </Text>
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    <TouchableOpacity
                      style={[
                        styles.marcarTodosBtn,
                        { backgroundColor: isDark ? "#450a0a" : "#fee2e2" },
                      ]}
                      onPress={marcarTodosAusentes}
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={13}
                        color="#dc2626"
                      />
                      <Text
                        style={[styles.marcarTodosText, { color: "#dc2626" }]}
                      >
                        Todos Ausentes
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.marcarTodosBtn,
                        { backgroundColor: colors.primarySoft },
                      ]}
                      onPress={marcarTodosPresentes}
                    >
                      <Ionicons
                        name="checkmark-done"
                        size={13}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          styles.marcarTodosText,
                          { color: colors.primary },
                        ]}
                      >
                        Todos Presentes
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* LISTADO DE ATLETAS */}
                {atletasList.map((atleta, index) => {
                  return (
                    <View
                      key={atleta.atleta_id}
                      style={[
                        styles.atletaCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      {/* INFORMACIÓN DEL ATLETA */}
                      <View style={styles.atletaInfoRow}>
                        {atleta.foto_perfil_url ? (
                          <Image
                            source={{ uri: atleta.foto_perfil_url }}
                            style={styles.avatarImg}
                          />
                        ) : (
                          <View
                            style={[
                              styles.avatarPlaceholder,
                              { backgroundColor: colors.primarySoft },
                            ]}
                          >
                            <Text
                              style={[
                                styles.avatarInitial,
                                { color: colors.primary },
                              ]}
                            >
                              {atleta.nombre.charAt(0)}
                              {atleta.apellido.charAt(0)}
                            </Text>
                          </View>
                        )}

                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text
                            style={[
                              styles.atletaNombre,
                              { color: colors.text },
                            ]}
                          >
                            {atleta.nombre} {atleta.apellido}
                          </Text>
                          <Text
                            style={[
                              styles.atletaCedula,
                              { color: colors.subtext },
                            ]}
                          >
                            CI: {atleta.cedula}
                          </Text>
                        </View>
                      </View>

                      {/* SELECTOR SEGMENTADO DE ASISTENCIA */}
                      <View
                        style={[
                          styles.segmentedContainer,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={[
                            styles.segmentBtn,
                            atleta.estatus === "Presente" && {
                              backgroundColor: isDark ? "#065f46" : "#dcfce7",
                            },
                          ]}
                          onPress={() =>
                            cambiarEstatusAtleta(index, "Presente")
                          }
                        >
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color={
                              atleta.estatus === "Presente"
                                ? "#16a34a"
                                : colors.subtext
                            }
                          />
                          <Text
                            style={[
                              styles.segmentText,
                              {
                                color:
                                  atleta.estatus === "Presente"
                                    ? "#16a34a"
                                    : colors.subtext,
                                fontWeight:
                                  atleta.estatus === "Presente"
                                    ? "bold"
                                    : "500",
                              },
                            ]}
                          >
                            Presente
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.segmentBtn,
                            atleta.estatus === "Ausente" && {
                              backgroundColor: isDark ? "#7f1d1d" : "#fee2e2",
                            },
                          ]}
                          onPress={() => cambiarEstatusAtleta(index, "Ausente")}
                        >
                          <Ionicons
                            name="close-circle"
                            size={14}
                            color={
                              atleta.estatus === "Ausente"
                                ? "#dc2626"
                                : colors.subtext
                            }
                          />
                          <Text
                            style={[
                              styles.segmentText,
                              {
                                color:
                                  atleta.estatus === "Ausente"
                                    ? "#dc2626"
                                    : colors.subtext,
                                fontWeight:
                                  atleta.estatus === "Ausente" ? "bold" : "500",
                              },
                            ]}
                          >
                            Ausente
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.segmentBtn,
                            atleta.estatus === "Justificado" && {
                              backgroundColor: isDark ? "#78350f" : "#fef3c7",
                            },
                          ]}
                          onPress={() =>
                            cambiarEstatusAtleta(index, "Justificado")
                          }
                        >
                          <Ionicons
                            name="alert-circle"
                            size={14}
                            color={
                              atleta.estatus === "Justificado"
                                ? "#d97706"
                                : colors.subtext
                            }
                          />
                          <Text
                            style={[
                              styles.segmentText,
                              {
                                color:
                                  atleta.estatus === "Justificado"
                                    ? "#d97706"
                                    : colors.subtext,
                                fontWeight:
                                  atleta.estatus === "Justificado"
                                    ? "bold"
                                    : "500",
                              },
                            ]}
                          >
                            Justificado
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* CAMPO DE NOTA CONDICIONAL SI ES JUSTIFICADO */}
                      {atleta.estatus === "Justificado" && (
                        <TextInput
                          placeholder="Motivo o reposo médico..."
                          placeholderTextColor={colors.subtext}
                          value={atleta.nota_justificacion || ""}
                          onChangeText={(txt) =>
                            cambiarNotaJustificacion(index, txt)
                          }
                          style={[
                            styles.justificacionInput,
                            {
                              backgroundColor: colors.inputBg,
                              borderColor: colors.border,
                              color: colors.text,
                            },
                          ]}
                        />
                      )}
                    </View>
                  );
                })}
              </ScrollView>

              {/* BARRA DE BOTÓN DE GUARDADO */}
              <View style={[styles.footer, { borderTopColor: colors.border }]}>
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                  onPress={handleGuardar}
                  disabled={guardando}
                  activeOpacity={0.85}
                >
                  {guardando ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <>
                      <Ionicons name="save-outline" size={18} color="#ffffff" />
                      <Text style={styles.saveBtnText}>
                        Registrar Pase de Lista
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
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
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    height: "88%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  headerSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 8,
  },
  loadingBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 12.5,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  metaCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
    gap: 10,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  metaValue: {
    fontSize: 12,
    fontWeight: "bold",
  },
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(150, 150, 150, 0.15)",
    paddingTop: 10,
  },
  counterTitle: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  counterSub: {
    fontSize: 10,
    marginTop: 1,
  },
  counterControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  counterBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  counterInput: {
    width: 44,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "bold",
    padding: 0,
  },
  quickBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: "bold",
  },
  marcarTodosBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  marcarTodosText: {
    fontSize: 11,
    fontWeight: "700",
  },
  atletaCard: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  atletaInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarImg: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  avatarPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    fontSize: 13,
    fontWeight: "bold",
  },
  atletaNombre: {
    fontSize: 13,
    fontWeight: "700",
  },
  atletaCedula: {
    fontSize: 11,
    marginTop: 1,
  },
  segmentedContainer: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
    borderRadius: 8,
  },
  segmentText: {
    fontSize: 10.5,
  },
  justificacionInput: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 11.5,
  },
  footer: {
    padding: 14,
    borderTopWidth: 1,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ffffff",
  },
});
