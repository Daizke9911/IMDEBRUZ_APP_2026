import React, { useState } from "react";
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
import {
  NutricionApiService,
  AtletaNutricionItem,
} from "@/services/nutricion.service";

interface Props {
  visible: boolean;
  atleta: AtletaNutricionItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

const TIPOS_DIETA = [
  "Equilibrada",
  "Hiperproteica",
  "Definición / Déficit",
  "Volumen Muscular",
  "Keto / Cetogénica",
  "Vegetariana Deportiva",
];

export default function CrearPlanNutricionalModal({
  visible,
  atleta,
  onClose,
  onSuccess,
}: Props) {
  const { colors } = useTheme();
  const notify = useAlert();

  const [guardando, setGuardando] = useState(false);
  const [titulo, setTitulo] = useState("Plan de Rendimiento");
  const [tipoDieta, setTipoDieta] = useState(TIPOS_DIETA[0]);
  const [calorias, setCalorias] = useState("2400");
  const [fechaInicio, setFechaInicio] = useState(
    new Date().toISOString().split("T")[0],
  );

  // Por defecto 30 días de duración
  const fechaFinDefault = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const [fechaFin, setFechaFin] = useState(fechaFinDefault);
  const [observaciones, setObservaciones] = useState("");

  // Cálculo en tiempo real de macronutrientes (25% Prot, 25% Grasa, 50% Carbs)
  const kcalNum = parseInt(calorias) || 0;
  const protG = Math.round((kcalNum * 0.25) / 4);
  const grasaG = Math.round((kcalNum * 0.25) / 9);
  const carbG = Math.round((kcalNum * 0.5) / 4);

  const handleGuardar = async () => {
    if (!atleta?.id) return;
    if (!titulo.trim()) {
      notify.warning(
        "Campo Requerido",
        "Ingresa un título para el plan nutricional.",
      );
      return;
    }
    if (kcalNum < 1100) {
      notify.warning(
        "Calorías Insuficientes",
        "El objetivo debe ser mayor a 1100 kcal.",
      );
      return;
    }

    try {
      setGuardando(true);
      const entrenadorId =
        await NutricionApiService.obtenerEntrenadorActualId();

      await NutricionApiService.crearPlan({
        titulo_plan: titulo.trim(),
        atleta_id: atleta.id,
        entrenador_id: entrenadorId,
        tipo_dieta: tipoDieta,
        calorias_diarias: kcalNum,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        observaciones: observaciones.trim() || undefined,
      });

      notify.success(
        "Plan Asignado",
        `El plan nutricional para ${atleta.persona.nombre} ha sido creado.`,
      );
      onSuccess();
      onClose();
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo guardar el plan.";
      notify.error("Error al Crear Plan", msg);
    } finally {
      setGuardando(false);
    }
  };

  if (!visible || !atleta) return null;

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
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>
                Nuevo Plan Nutricional
              </Text>
              <Text style={[styles.subtitle, { color: colors.primary }]}>
                Atleta: {atleta.persona.nombre} {atleta.persona.apellido}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
            >
              <Ionicons name="close" size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {/* TÍTULO */}
            <Text style={[styles.label, { color: colors.text }]}>
              Título del Plan
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              value={titulo}
              onChangeText={setTitulo}
              placeholder="Ej. Fase de Fuerza y Masa"
              placeholderTextColor={colors.subtext}
            />

            {/* TIPO DE DIETA */}
            <Text style={[styles.label, { color: colors.text }]}>
              Enfoque Dietético
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dietasScroll}
            >
              {TIPOS_DIETA.map((dieta) => (
                <TouchableOpacity
                  key={dieta}
                  style={[
                    styles.dietaPill,
                    {
                      backgroundColor:
                        tipoDieta === dieta ? colors.primary : colors.inputBg,
                      borderColor:
                        tipoDieta === dieta ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setTipoDieta(dieta)}
                >
                  <Text
                    style={[
                      styles.dietaPillText,
                      { color: tipoDieta === dieta ? "#ffffff" : colors.text },
                    ]}
                  >
                    {dieta}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* OBJETIVO CALÓRICO */}
            <Text style={[styles.label, { color: colors.text }]}>
              Meta Calórica Diaria (Kcal)
            </Text>
            <View
              style={[
                styles.inputWithIcon,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <Ionicons name="flame-outline" size={18} color="#ea580c" />
              <TextInput
                style={[styles.innerInput, { color: colors.text }]}
                value={calorias}
                onChangeText={setCalorias}
                keyboardType="numeric"
                placeholder="2400"
                placeholderTextColor={colors.subtext}
              />
              <Text style={[styles.inputSuffix, { color: colors.subtext }]}>
                kcal/día
              </Text>
            </View>

            {/* PREVISIÓN DE MACROS */}
            <View
              style={[
                styles.macrosCard,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.macrosCardTitle, { color: colors.subtext }]}>
                DISTRIBUCIÓN DE MACRONUTRIENTES ESTIMADA
              </Text>
              <View style={styles.macrosRow}>
                <View style={styles.macroBox}>
                  <Text style={[styles.macroVal, { color: "#3b82f6" }]}>
                    {carbG}g
                  </Text>
                  <Text style={[styles.macroLbl, { color: colors.subtext }]}>
                    Carbos (50%)
                  </Text>
                </View>
                <View style={styles.macroBox}>
                  <Text style={[styles.macroVal, { color: "#ef4444" }]}>
                    {protG}g
                  </Text>
                  <Text style={[styles.macroLbl, { color: colors.subtext }]}>
                    Proteína (25%)
                  </Text>
                </View>
                <View style={styles.macroBox}>
                  <Text style={[styles.macroVal, { color: "#eab308" }]}>
                    {grasaG}g
                  </Text>
                  <Text style={[styles.macroLbl, { color: colors.subtext }]}>
                    Grasas (25%)
                  </Text>
                </View>
              </View>
            </View>

            {/* RANGO DE FECHAS */}
            <View style={styles.fechasRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Fecha Inicio
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  value={fechaInicio}
                  onChangeText={setFechaInicio}
                  placeholder="AAAA-MM-DD"
                  placeholderTextColor={colors.subtext}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Fecha Fin
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  value={fechaFin}
                  onChangeText={setFechaFin}
                  placeholder="AAAA-MM-DD"
                  placeholderTextColor={colors.subtext}
                />
              </View>
            </View>

            {/* OBSERVACIONES */}
            <Text style={[styles.label, { color: colors.text }]}>
              Pautas y Recomendaciones
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              value={observaciones}
              onChangeText={setObservaciones}
              placeholder="Ej. Ingerir al menos 2.5 litros de agua y consumir carbohidratos complejos antes del entrenamiento."
              placeholderTextColor={colors.subtext}
              multiline
              numberOfLines={3}
            />
          </ScrollView>

          {/* BOTÓN GUARDAR */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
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
                    name="checkmark-circle-outline"
                    size={18}
                    color="#ffffff"
                  />
                  <Text style={styles.btnSubmitText}>
                    Guardar y Asignar Plan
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
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  innerInput: { flex: 1, fontSize: 13 },
  inputSuffix: { fontSize: 12, fontWeight: "600" },
  dietasScroll: { gap: 8, paddingVertical: 4 },
  dietaPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  dietaPillText: { fontSize: 11.5, fontWeight: "700" },
  macrosCard: { padding: 12, borderRadius: 14, borderWidth: 1, gap: 8 },
  macrosCardTitle: { fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
  macrosRow: { flexDirection: "row", justifyContent: "space-around" },
  macroBox: { alignItems: "center" },
  macroVal: { fontSize: 15, fontWeight: "bold" },
  macroLbl: { fontSize: 10.5, marginTop: 2 },
  fechasRow: { flexDirection: "row", gap: 10 },
  textArea: {
    height: 75,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
    fontSize: 13,
    textAlignVertical: "top",
  },
  footer: { padding: 18, borderTopWidth: 1 },
  btnSubmit: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 46,
    borderRadius: 14,
    gap: 8,
  },
  btnSubmitText: { color: "#ffffff", fontSize: 14, fontWeight: "bold" },
});
