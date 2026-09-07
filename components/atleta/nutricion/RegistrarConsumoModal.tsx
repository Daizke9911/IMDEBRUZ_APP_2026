import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { AtletaNutricionApiService } from "@/services/atletaNutricion.service";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const TIPOS_COMIDA = ["Desayuno", "Almuerzo", "Cena", "Merienda", "Snack"];
const ATALHOS_KCAL = [150, 300, 500, 750];

export default function RegistrarConsumoModal({
  visible,
  onClose,
  onSuccess,
}: Props) {
  const { colors } = useTheme();
  const notify = useAlert();

  const [tipoComida, setTipoComida] = useState(TIPOS_COMIDA[0]);
  const [calorias, setCalorias] = useState("");
  const [guardando, setGuardando] = useState(false);

  const agregarCalorias = (cantidad: number) => {
    const actual = parseInt(calorias) || 0;
    setCalorias(String(actual + cantidad));
  };

  const handleGuardar = async () => {
    const kcalNum = parseInt(calorias);
    if (!kcalNum || kcalNum <= 0) {
      notify.warning(
        "Calorías Inválidas",
        "Ingresa una cantidad de calorías mayor a 0.",
      );
      return;
    }

    try {
      setGuardando(true);
      await AtletaNutricionApiService.registrarConsumo({
        tipo_comida: tipoComida,
        kcal_totales: kcalNum,
      });

      notify.success("Consumo Guardado", `${kcalNum} kcal añadidas a tu día.`);
      setCalorias("");
      onSuccess();
      onClose();
    } catch (error: any) {
      notify.error(
        "Error",
        error.response?.data?.message || "No se pudo registrar el consumo.",
      );
    } finally {
      setGuardando(false);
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
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>
                Registrar Calorías de Hoy
              </Text>
              <Text style={[styles.sub, { color: colors.subtext }]}>
                Suma los alimentos que consumiste
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
            >
              <Ionicons name="close" size={18} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            {/* TIPO DE COMIDA */}
            <Text style={[styles.label, { color: colors.text }]}>
              Tipo de Comida
            </Text>
            <View style={styles.tiposRow}>
              {TIPOS_COMIDA.map((t) => {
                const activo = tipoComida === t;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.tipoPill,
                      {
                        backgroundColor: activo
                          ? colors.primary
                          : colors.inputBg,
                        borderColor: activo ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => setTipoComida(t)}
                  >
                    <Text
                      style={[
                        styles.tipoPillText,
                        { color: activo ? "#ffffff" : colors.text },
                      ]}
                    >
                      {t}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* INPUT DE CALORÍAS */}
            <Text style={[styles.label, { color: colors.text, marginTop: 14 }]}>
              Calorías Consumidas (Kcal)
            </Text>
            <View
              style={[
                styles.inputBox,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <Ionicons name="flame" size={20} color="#ea580c" />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                keyboardType="numeric"
                placeholder="Ej. 450"
                placeholderTextColor={colors.subtext}
                value={calorias}
                onChangeText={setCalorias}
                autoFocus
              />
              <Text style={[styles.unit, { color: colors.subtext }]}>kcal</Text>
            </View>

            {/* ATAJOS RÁPIDOS */}
            <View style={styles.atajosRow}>
              {ATALHOS_KCAL.map((val) => (
                <TouchableOpacity
                  key={val}
                  style={[
                    styles.btnAtajo,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => agregarCalorias(val)}
                >
                  <Text style={[styles.btnAtajoTxt, { color: colors.text }]}>
                    +{val}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.btnSubmit, { backgroundColor: colors.primary }]}
              onPress={handleGuardar}
              disabled={guardando}
            >
              {guardando ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Ionicons
                    name="add-circle-outline"
                    size={18}
                    color="#ffffff"
                  />
                  <Text style={styles.btnSubmitTxt}>
                    Añadir al Registro Diario
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingBottom: 25,
  },
  handle: {
    width: 36,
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
  sub: { fontSize: 11, marginTop: 1 },
  closeBtn: { padding: 6, borderRadius: 8 },
  body: { paddingHorizontal: 20, paddingTop: 14 },
  label: { fontSize: 12, fontWeight: "700", marginBottom: 6 },
  tiposRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tipoPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  tipoPillText: { fontSize: 11.5, fontWeight: "bold" },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    gap: 8,
  },
  input: { flex: 1, fontSize: 16, fontWeight: "bold" },
  unit: { fontSize: 13, fontWeight: "600" },
  atajosRow: { flexDirection: "row", gap: 8, marginVertical: 12 },
  btnAtajo: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  btnAtajoTxt: { fontSize: 12, fontWeight: "700" },
  btnSubmit: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 46,
    borderRadius: 12,
    gap: 6,
    marginTop: 4,
  },
  btnSubmitTxt: { color: "#ffffff", fontSize: 13.5, fontWeight: "bold" },
});
