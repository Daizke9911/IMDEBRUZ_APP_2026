import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function FundamentosNutricionalesModal({
  visible,
  onClose,
}: Props) {
  const { colors, isDark } = useTheme();

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View
          style={[
            styles.modalCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* CABECERA */}
          <View
            style={[styles.modalHeader, { borderBottomColor: colors.border }]}
          >
            <View style={styles.headerTitleGroup}>
              <View
                style={[
                  styles.headerIconCircle,
                  { backgroundColor: isDark ? "#172554" : "#eff6ff" },
                ]}
              >
                <Ionicons name="school" size={20} color="#2563eb" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                  Aval Científico y Metodológico
                </Text>
                <Text
                  style={[styles.headerSubtitle, { color: colors.subtext }]}
                >
                  Bases teóricas aplicadas en el algoritmo
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
            >
              <Ionicons name="close" size={18} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          {/* CUERPO SCROLLEABLE */}
          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={styles.modalBodyContent}
            showsVerticalScrollIndicator={false}
          >
            {/* NOTA INSTITUCIONAL */}
            <View
              style={[
                styles.institutionalNote,
                {
                  backgroundColor: isDark ? "#082f49" : "#eff6ff",
                  borderColor: isDark ? "#0369a1" : "#bfdbfe",
                },
              ]}
            >
              <Ionicons
                name="information-circle"
                size={18}
                color="#0284c7"
                style={{ marginTop: 2 }}
              />
              <Text
                style={[
                  styles.institutionalNoteText,
                  { color: isDark ? "#e0f2fe" : "#1e40af" },
                ]}
              >
                Este módulo garantiza que los datos generados para los atletas
                de <Text style={{ fontWeight: "bold" }}>IMDEBRUZ</Text> cumplan
                con los estándares internacionales de nutrición deportiva y
                cineantropometría.
              </Text>
            </View>

            {/* BASE 1: YUHASZ */}
            <View
              style={[
                styles.cardItem,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View style={styles.cardItemHeader}>
                <Ionicons name="body-outline" size={18} color="#0d9488" />
                <Text style={[styles.cardItemTitle, { color: colors.text }]}>
                  Composición Corporal
                </Text>
              </View>
              <Text style={[styles.cardItemSub, { color: colors.subtext }]}>
                MÉTODO DE YUHASZ (1974)
              </Text>
              <Text style={[styles.cardItemDesc, { color: colors.subtext }]}>
                Calcula automáticamente el porcentaje de grasa corporal
                utilizando la ecuación modificada de Yuhasz, validada para
                atletas de alto rendimiento.
              </Text>
              <View
                style={[
                  styles.formulaBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.formulaText, { color: colors.text }]}>
                  % Grasa = (∑ 4 pliegues × 0.153) + Constante (Sexo)
                </Text>
              </View>
              <Text
                style={[styles.cardItemFootnote, { color: colors.subtext }]}
              >
                * Sumatoria de Tricipital, Subescapular, Supraespinal y
                Abdominal bajo protocolo ISAK.
              </Text>
            </View>

            {/* BASE 2: ATWATER */}
            <View
              style={[
                styles.cardItem,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View style={styles.cardItemHeader}>
                <Ionicons name="calculator-outline" size={18} color="#2563eb" />
                <Text style={[styles.cardItemTitle, { color: colors.text }]}>
                  Algoritmo Calórico
                </Text>
              </View>
              <Text style={[styles.cardItemSub, { color: colors.subtext }]}>
                SISTEMA DE ATWATER
              </Text>
              <Text style={[styles.cardItemDesc, { color: colors.subtext }]}>
                La conversión del objetivo energético diario a gramos netos de
                comida se rige por los Factores Generales de Atwater:
              </Text>
              <View style={styles.atwaterList}>
                <View style={styles.atwaterRow}>
                  <View style={[styles.dot, { backgroundColor: "#ef4444" }]} />
                  <Text style={[styles.atwaterText, { color: colors.text }]}>
                    <Text style={{ fontWeight: "bold" }}>1g Proteína</Text> = 4
                    Kcal
                  </Text>
                </View>
                <View style={styles.atwaterRow}>
                  <View style={[styles.dot, { backgroundColor: "#f59e0b" }]} />
                  <Text style={[styles.atwaterText, { color: colors.text }]}>
                    <Text style={{ fontWeight: "bold" }}>1g Carbohidrato</Text>{" "}
                    = 4 Kcal
                  </Text>
                </View>
                <View style={styles.atwaterRow}>
                  <View style={[styles.dot, { backgroundColor: "#3b82f6" }]} />
                  <Text style={[styles.atwaterText, { color: colors.text }]}>
                    <Text style={{ fontWeight: "bold" }}>1g Grasa</Text> = 9
                    Kcal
                  </Text>
                </View>
              </View>
            </View>

            {/* BASE 3: ACSM */}
            <View
              style={[
                styles.cardItem,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View style={styles.cardItemHeader}>
                <Ionicons name="pie-chart-outline" size={18} color="#ea580c" />
                <Text style={[styles.cardItemTitle, { color: colors.text }]}>
                  Distribución de Macronutrientes
                </Text>
              </View>
              <Text style={[styles.cardItemSub, { color: colors.subtext }]}>
                COLEGIO AMERICANO DE MEDICINA DEL DEPORTE (ACSM)
              </Text>
              <Text style={[styles.cardItemDesc, { color: colors.subtext }]}>
                Configuración optimizada para favorecer la resíntesis de
                glucógeno y la recuperación muscular deportiva:
              </Text>
              <View style={styles.acsmGrid}>
                <View
                  style={[
                    styles.acsmCard,
                    {
                      backgroundColor: isDark ? "#422006" : "#fefce8",
                      borderColor: isDark ? "#713f12" : "#fef08a",
                    },
                  ]}
                >
                  <Text style={[styles.acsmPercent, { color: "#ca8a04" }]}>
                    50%
                  </Text>
                  <Text style={[styles.acsmName, { color: "#854d0e" }]}>
                    Carbohidratos
                  </Text>
                  <Text style={styles.acsmDetail}>Energía y ATP</Text>
                </View>

                <View
                  style={[
                    styles.acsmCard,
                    {
                      backgroundColor: isDark ? "#450a0a" : "#fef2f2",
                      borderColor: isDark ? "#7f1d1d" : "#fecaca",
                    },
                  ]}
                >
                  <Text style={[styles.acsmPercent, { color: "#dc2626" }]}>
                    25%
                  </Text>
                  <Text style={[styles.acsmName, { color: "#991b1b" }]}>
                    Proteínas
                  </Text>
                  <Text style={styles.acsmDetail}>Reparación</Text>
                </View>

                <View
                  style={[
                    styles.acsmCard,
                    {
                      backgroundColor: isDark ? "#172554" : "#eff6ff",
                      borderColor: isDark ? "#1e3a8a" : "#bfdbfe",
                    },
                  ]}
                >
                  <Text style={[styles.acsmPercent, { color: "#2563eb" }]}>
                    25%
                  </Text>
                  <Text style={[styles.acsmName, { color: "#1e40af" }]}>
                    Grasas
                  </Text>
                  <Text style={styles.acsmDetail}>Regulación</Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* PIE */}
          <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.btnOk, { backgroundColor: colors.primary }]}
              onPress={onClose}
            >
              <Text style={styles.btnOkText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 520,
    maxHeight: "88%",
    borderRadius: 22,
    borderWidth: 1,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  headerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { fontSize: 15, fontWeight: "bold" },
  headerSubtitle: { fontSize: 11, marginTop: 1 },
  closeBtn: { padding: 6, borderRadius: 8 },
  modalBody: { paddingHorizontal: 18 },
  modalBodyContent: { paddingVertical: 14, gap: 12 },
  institutionalNote: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  institutionalNoteText: { flex: 1, fontSize: 11.5, lineHeight: 17 },
  cardItem: { padding: 14, borderRadius: 14, borderWidth: 1, gap: 6 },
  cardItemHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardItemTitle: { fontSize: 13.5, fontWeight: "bold" },
  cardItemSub: { fontSize: 9.5, fontWeight: "800", letterSpacing: 0.5 },
  cardItemDesc: { fontSize: 12, lineHeight: 17 },
  formulaBox: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  formulaText: { fontSize: 11.5, fontWeight: "700", fontFamily: "monospace" },
  cardItemFootnote: { fontSize: 10.5, fontStyle: "italic", marginTop: 2 },
  atwaterList: { gap: 6, marginTop: 4 },
  atwaterRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  atwaterText: { fontSize: 12 },
  acsmGrid: { flexDirection: "row", gap: 8, marginTop: 4 },
  acsmCard: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  acsmPercent: { fontSize: 16, fontWeight: "900" },
  acsmName: { fontSize: 11, fontWeight: "bold", marginTop: 2 },
  acsmDetail: { fontSize: 9, opacity: 0.8, marginTop: 2, textAlign: "center" },
  modalFooter: { padding: 14, borderTopWidth: 1, alignItems: "flex-end" },
  btnOk: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 10 },
  btnOkText: { color: "#ffffff", fontSize: 13, fontWeight: "bold" },
});
