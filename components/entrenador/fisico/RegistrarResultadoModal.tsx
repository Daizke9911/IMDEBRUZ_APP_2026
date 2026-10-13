import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { FisicoApiService, PlanFisicoPrueba } from "@/services/fisico.service";

interface Props {
  visible: boolean;
  planId: number;
  prueba: PlanFisicoPrueba | null;
  atletaId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function RegistrarResultadoModal({
  visible,
  planId,
  prueba,
  atletaId,
  onClose,
  onSuccess,
}: Props) {
  const { colors } = useTheme();
  const notify = useAlert();

  const [guardando, setGuardando] = useState(false);
  const [valor, setValor] = useState("");
  const [fechaRegistro, setFechaRegistro] = useState("");
  const [observaciones, setObservaciones] = useState("");

  const getTodayFormatted = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, "0");
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  useEffect(() => {
    if (visible) {
      setValor("");
      setFechaRegistro(getTodayFormatted());
      setObservaciones("");
    }
  }, [visible]);

  const parseFecha = (str: string) => {
    if (!str) return null;
    const parts = str.split("/");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return null;
  };

  const handleGuardar = async () => {
    if (!prueba) return;

    if (!valor.trim()) {
      notify.warning("Campo Requerido", "Debes ingresar un valor para el resultado.");
      return;
    }

    const parsedFecha = parseFecha(fechaRegistro);
    if (!parsedFecha) {
      notify.warning("Fecha Inválida", "La fecha debe tener el formato DD/MM/AAAA.");
      return;
    }

    try {
      setGuardando(true);
      await FisicoApiService.registrarResultado(planId, prueba.id, {
        atleta_id: atletaId,
        valor: valor.trim(),
        fecha_registro: parsedFecha,
        observaciones: observaciones.trim() || null,
      });

      notify.success(
        "Resultado registrado",
        `${prueba.nombre_prueba}: ${valor} ${prueba.unidad_medida || ""}`
      );
      onSuccess();
      onClose();
    } catch (error: any) {
      const msg = error.response?.data?.message || "Error al registrar el resultado.";
      notify.error("Error", msg);
    } finally {
      setGuardando(false);
    }
  };

  if (!visible || !prueba) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />

            <View style={[styles.header, { borderBottomColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>
                  Registrar Resultado
                </Text>
                <Text style={[styles.subtitle, { color: colors.primary }]}>
                  {prueba.nombre_prueba} {prueba.unidad_medida ? `(${prueba.unidad_medida})` : ""}
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}>
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            <View style={styles.bodyContent}>
              <Text style={[styles.label, { color: colors.text }]}>Valor *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                value={valor}
                onChangeText={setValor}
                keyboardType="numeric"
                placeholder={`Ej. 10${prueba.unidad_medida ? ` ${prueba.unidad_medida}` : ""}`}
                placeholderTextColor={colors.subtext}
              />

              <Text style={[styles.label, { color: colors.text }]}>Fecha de Registro *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                value={fechaRegistro}
                onChangeText={setFechaRegistro}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.subtext}
              />

              <Text style={[styles.label, { color: colors.text }]}>Observaciones (Opcional)</Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
                value={observaciones}
                onChangeText={setObservaciones}
                placeholder="Anotaciones sobre el resultado..."
                placeholderTextColor={colors.subtext}
                multiline
                numberOfLines={2}
              />
            </View>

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
  bodyContent: { paddingHorizontal: 20, paddingVertical: 14, gap: 10 },
  label: { fontSize: 12.5, fontWeight: "700", marginTop: 4 },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  textArea: {
    height: 60,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    textAlignVertical: "top",
  },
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
