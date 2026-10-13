import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { FisicoApiService, PlanFisicoItem, CrearPlanFisicoPayload } from "@/services/fisico.service";

interface Props {
  visible: boolean;
  atletaId: number;
  atletaNombre: string;
  planAEditar: PlanFisicoItem | null;
  onClose: () => void;
  onSuccess: (plan: PlanFisicoItem) => void;
}

const ESTADOS: ("activo" | "inactivo" | "completado" | "finalizado")[] = ["activo", "inactivo", "completado", "finalizado"];

export default function CrearPlanFisicoModal({
  visible,
  atletaId,
  atletaNombre,
  planAEditar,
  onClose,
  onSuccess,
}: Props) {
  const { colors } = useTheme();
  const notify = useAlert();

  const [guardando, setGuardando] = useState(false);
  const [nombrePlan, setNombrePlan] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [objetivos, setObjetivos] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [estado, setEstado] = useState<"activo" | "inactivo" | "completado" | "finalizado">("activo");
  const [observaciones, setObservaciones] = useState("");

  const formatFechaToDisplay = (fechaYMD: string) => {
    if (!fechaYMD) return "";
    const parts = fechaYMD.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return fechaYMD;
  };

  const parseFecha = (str: string) => {
    if (!str) return null;
    const parts = str.split("/");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return null;
  };

  useEffect(() => {
    if (visible) {
      if (planAEditar) {
        setNombrePlan(planAEditar.nombre_plan || "");
        setDescripcion(planAEditar.descripcion || "");
        setObjetivos(planAEditar.objetivos || "");
        setFechaInicio(formatFechaToDisplay(planAEditar.fecha_inicio || ""));
        setFechaFin(planAEditar.fecha_fin ? formatFechaToDisplay(planAEditar.fecha_fin) : "");
        setEstado(planAEditar.estado || "activo");
        setObservaciones(planAEditar.observaciones || "");
      } else {
        setNombrePlan("");
        setDescripcion("");
        setObjetivos("");
        setFechaInicio("");
        setFechaFin("");
        setEstado("activo");
        setObservaciones("");
      }
    }
  }, [visible, planAEditar]);

  const handleGuardar = async () => {
    if (!nombrePlan.trim()) {
      notify.warning("Campo Requerido", "Ingresa el nombre del plan.");
      return;
    }

    const parsedFechaInicio = parseFecha(fechaInicio);
    if (!parsedFechaInicio) {
      notify.warning("Fecha Inválida", "La fecha de inicio debe tener el formato DD/MM/AAAA.");
      return;
    }

    let parsedFechaFin = null;
    if (fechaFin.trim()) {
      parsedFechaFin = parseFecha(fechaFin);
      if (!parsedFechaFin) {
        notify.warning("Fecha Inválida", "La fecha de fin debe tener el formato DD/MM/AAAA.");
        return;
      }
    }

    try {
      setGuardando(true);
      const payload: CrearPlanFisicoPayload = {
        atleta_id: atletaId,
        nombre_plan: nombrePlan.trim(),
        descripcion: descripcion.trim() || null,
        objetivos: objetivos.trim() || null,
        fecha_inicio: parsedFechaInicio,
        fecha_fin: parsedFechaFin,
        estado: estado,
        observaciones: observaciones.trim() || null,
      };

      let result;
      if (planAEditar) {
        result = await FisicoApiService.actualizarPlan(planAEditar.id, payload);
        notify.success("Plan Actualizado", `El plan ha sido actualizado correctamente.`);
      } else {
        result = await FisicoApiService.crearPlan(payload);
        notify.success("Plan Creado", `El plan ha sido creado para ${atletaNombre}.`);
      }

      onSuccess(result);
      onClose();
    } catch (error: any) {
      const msg = error.response?.data?.message || "No se pudo guardar el plan.";
      notify.error("Error", msg);
    } finally {
      setGuardando(false);
    }
  };

  const getEstadoColor = (est: string) => {
    switch (est) {
      case "activo": return "#16a34a"; // green
      case "inactivo": return "#64748b"; // gray
      case "completado": return "#3b82f6"; // blue
      case "finalizado": return "#f59e0b"; // amber
      default: return colors.primary;
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />

            <View style={[styles.header, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {planAEditar ? "Editar Plan Físico" : "Nuevo Plan Físico"}
                </Text>
                <Text style={[styles.subtitle, { color: colors.primary }]}>
                  Atleta: {atletaNombre}
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}>
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, { color: colors.text }]}>Nombre del Plan *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                value={nombrePlan}
                onChangeText={setNombrePlan}
                placeholder="Ej. Mesociclo Fuerza 1"
                placeholderTextColor={colors.subtext}
              />

              <Text style={[styles.label, { color: colors.text }]}>Descripción</Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                value={descripcion}
                onChangeText={setDescripcion}
                placeholder="Descripción del plan..."
                placeholderTextColor={colors.subtext}
                multiline
                numberOfLines={3}
              />

              <Text style={[styles.label, { color: colors.text }]}>Objetivos</Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                value={objetivos}
                onChangeText={setObjetivos}
                placeholder="Ej: Mejorar resistencia cardiovascular, ganar 5kg de masa muscular..."
                placeholderTextColor={colors.subtext}
                multiline
                numberOfLines={3}
              />

              <View style={styles.fechasRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: colors.text }]}>Fecha Inicio *</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                    value={fechaInicio}
                    onChangeText={setFechaInicio}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={colors.subtext}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: colors.text }]}>Fecha Fin</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                    value={fechaFin}
                    onChangeText={setFechaFin}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={colors.subtext}
                  />
                </View>
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Estado</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.estadosScroll}>
                {ESTADOS.map((est) => {
                  const isActive = estado === est;
                  const color = getEstadoColor(est);
                  return (
                    <TouchableOpacity
                      key={est}
                      style={[
                        styles.estadoPill,
                        {
                          backgroundColor: isActive ? color : colors.inputBg,
                          borderColor: isActive ? color : colors.border,
                        },
                      ]}
                      onPress={() => setEstado(est)}
                    >
                      <Text style={[styles.estadoPillText, { color: isActive ? "#ffffff" : colors.text, textTransform: 'capitalize' }]}>
                        {est}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={[styles.label, { color: colors.text }]}>Observaciones</Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                value={observaciones}
                onChangeText={setObservaciones}
                placeholder="Cualquier nota adicional..."
                placeholderTextColor={colors.subtext}
                multiline
                numberOfLines={3}
              />
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  style={[styles.btnCancel, { backgroundColor: colors.inputBg, borderColor: colors.border }]}
                  onPress={onClose}
                >
                  <Text style={[styles.btnCancelText, { color: colors.text }]}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btnSubmit, { backgroundColor: colors.primary }]}
                  onPress={handleGuardar}
                  disabled={guardando}
                >
                  {guardando ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.btnSubmitText}>Guardar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    maxHeight: "90%",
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
  subtitle: { fontSize: 12, marginTop: 2, fontWeight: "600" },
  closeBtn: { padding: 6, borderRadius: 8 },
  body: { paddingHorizontal: 20 },
  bodyContent: { paddingVertical: 14, gap: 10 },
  label: { fontSize: 12.5, fontWeight: "700", marginTop: 4 },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  textArea: {
    height: 75,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    textAlignVertical: "top",
  },
  fechasRow: { flexDirection: "row", gap: 10 },
  estadosScroll: { gap: 8, paddingVertical: 4 },
  estadoPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  estadoPillText: { fontSize: 11.5, fontWeight: "700" },
  footer: { padding: 18, borderTopWidth: 1 },
  btnCancel: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
  },
  btnCancelText: { fontSize: 14, fontWeight: "bold" },
  btnSubmit: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: 46,
    borderRadius: 14,
  },
  btnSubmitText: { color: "#ffffff", fontSize: 14, fontWeight: "bold" },
});
