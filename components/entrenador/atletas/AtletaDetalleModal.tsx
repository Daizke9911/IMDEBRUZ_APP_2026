import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { AtletaApiService, AtletaItem } from "@/services/atleta.service";

interface Props {
  visible: boolean;
  atleta: AtletaItem | null;
  onClose: () => void;
  onEdit: (atleta: AtletaItem) => void;
}

const formatearFechaLegible = (fechaStr?: string | null): string => {
  if (!fechaStr) return "N/D";
  const soloFecha = fechaStr.split("T")[0];
  const partes = soloFecha.split("-");
  if (partes.length === 3) {
    const [anio, mes, dia] = partes;
    return `${dia}/${mes}/${anio}`;
  }
  return soloFecha;
};

export default function AtletaDetalleModal({
  visible,
  atleta,
  onClose,
  onEdit,
}: Props) {
  const { colors, isDark } = useTheme();

  const [loading, setLoading] = useState(false);
  const [detalle, setDetalle] = useState<AtletaItem | null>(null);

  useEffect(() => {
    if (visible && atleta?.id) {
      cargarDetalle(atleta.id);
    } else if (!visible) {
      setDetalle(null);
      setLoading(false);
    }
  }, [visible, atleta?.id]);

  const cargarDetalle = async (id: number) => {
    try {
      setLoading(true);
      const data = await AtletaApiService.obtener(id);
      setDetalle(data);
    } catch (error) {
      console.error("Error al cargar expediente completo:", error);
    } finally {
      setLoading(false);
    }
  };

  const item = detalle || atleta;
  if (!visible || !item) return null;

  const morfo = item.atleta?.morfologico;
  const representantes = item.atleta?.representantes || [];
  const disciplinas = item.atleta?.disciplinas || [];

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
              <View style={styles.titleRow}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                  Expediente del Atleta
                </Text>
                {loading && (
                  <ActivityIndicator size="small" color={colors.primary} />
                )}
              </View>
              <Text style={[styles.headerSub, { color: colors.subtext }]}>
                Ficha técnica y biomédica
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
            >
              <Ionicons name="close" size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          {/* CUERPO CON SCROLL GARANTIZADO */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* PERFIL PRINCIPAL */}
            <View
              style={[
                styles.profileCard,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              {item.foto_perfil ? (
                <Image
                  source={{ uri: item.foto_perfil }}
                  style={styles.avatarImg}
                />
              ) : (
                <View
                  style={[
                    styles.avatarPlaceholder,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Text style={[styles.avatarText, { color: colors.primary }]}>
                    {item.nombre.charAt(0)}
                    {item.apellido.charAt(0)}
                  </Text>
                </View>
              )}

              <View style={styles.profileInfo}>
                <Text style={[styles.nombre, { color: colors.text }]}>
                  {item.nombre} {item.apellido}
                </Text>
                <Text style={[styles.cedula, { color: colors.subtext }]}>
                  {item.cedula
                    ? `${item.nacionalidad?.nombre_nacionalidad?.startsWith("E") ? "E-" : "V-"}${item.cedula}`
                    : "Sin Cédula (Menor de edad)"}
                </Text>

                {/* DISCIPLINAS */}
                <View style={styles.tagsRow}>
                  {disciplinas.length > 0 ? (
                    disciplinas.map((disc) => (
                      <View
                        key={disc.id}
                        style={[
                          styles.tagPill,
                          { backgroundColor: colors.primarySoft },
                        ]}
                      >
                        <Ionicons
                          name="fitness-outline"
                          size={11}
                          color={colors.primary}
                        />
                        <Text
                          style={[
                            styles.tagPillText,
                            { color: colors.primary },
                          ]}
                        >
                          {disc.nombre_disciplina}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text
                      style={[styles.emptySubText, { color: colors.subtext }]}
                    >
                      Sin disciplina asignada
                    </Text>
                  )}
                </View>
              </View>
            </View>

            {/* DATOS PERSONALES */}
            <View
              style={[
                styles.sectionBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                <Ionicons
                  name="person-outline"
                  size={14}
                  color={colors.primary}
                />{" "}
                Datos Personales
              </Text>
              <View style={styles.grid2}>
                <View style={styles.fieldCol}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Edad / Nacimiento
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {item.edad} años (
                    {formatearFechaLegible(item.fecha_nacimiento)})
                  </Text>
                </View>
                <View style={styles.fieldCol}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Contacto Telefónico
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {item.telefono_movil || "No registrado"}
                  </Text>
                </View>
                <View style={{ width: "100%", marginTop: 8 }}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Dirección / Sector
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {item.comunidad?.comunidad
                      ? `${item.comunidad.comunidad} - `
                      : ""}
                    {item.direccion || "No registrada"}
                  </Text>
                </View>
              </View>
            </View>

            {/* MORFOLOGÍA Y CONDICIÓN MÉDICA */}
            <View
              style={[
                styles.sectionBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                <Ionicons name="medkit-outline" size={14} color="#ef4444" />{" "}
                Morfología y Tallas
              </Text>

              {morfo?.alergico_medicamentos && (
                <View style={styles.alergiaAlert}>
                  <Ionicons name="alert-circle" size={16} color="#dc2626" />
                  <Text style={styles.alergiaText}>
                    Alerta Médica:{" "}
                    {morfo.especificacion_alergia ||
                      "Alergia o condición especial"}
                  </Text>
                </View>
              )}

              <View style={styles.grid3}>
                <View style={styles.tallaItem}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Tipo Sangre
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {morfo?.tipo_sangre || "N/A"}
                  </Text>
                </View>
                <View style={styles.tallaItem}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Lateralidad
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {morfo?.lateralidad || "N/A"}
                  </Text>
                </View>
                <View style={styles.tallaItem}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Calzado
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {morfo?.talla_zapato || "-"}
                  </Text>
                </View>
                <View style={styles.tallaItem}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Franela
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {morfo?.talla_franela || "-"}
                  </Text>
                </View>
                <View style={styles.tallaItem}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Short
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {morfo?.talla_short || "-"}
                  </Text>
                </View>
                <View style={styles.tallaItem}>
                  <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
                    Mono / Chaqueta
                  </Text>
                  <Text style={[styles.fieldVal, { color: colors.text }]}>
                    {morfo?.talla_mono || "-"} / {morfo?.talla_chaqueta || "-"}
                  </Text>
                </View>
              </View>
            </View>

            {/* GRUPO FAMILIAR / REPRESENTANTES */}
            <View
              style={[
                styles.sectionBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                <Ionicons name="people-outline" size={14} color="#0284c7" />{" "}
                Representantes / Familiares ({representantes.length})
              </Text>

              {representantes.length === 0 ? (
                <Text style={[styles.emptySubText, { color: colors.subtext }]}>
                  Sin representantes registrados.
                </Text>
              ) : (
                representantes.map((rep, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.repCard,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.repNombre, { color: colors.text }]}>
                        {rep.persona?.nombre} {rep.persona?.apellido}
                      </Text>
                      <Text style={[styles.repMeta, { color: colors.subtext }]}>
                        {rep.pivot?.parentesco || "Familiar"} • CI:{" "}
                        {rep.persona?.cedula || "N/A"}
                      </Text>
                    </View>
                    {rep.pivot?.es_representante_legal && (
                      <View style={styles.legalBadge}>
                        <Text style={styles.legalBadgeText}>Rep. Legal</Text>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>

            {/* OBSERVACIONES */}
            {item.atleta?.observaciones ? (
              <View
                style={[
                  styles.sectionBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Observaciones Técnicas
                </Text>
                <Text style={[styles.obsText, { color: colors.subtext }]}>
                  {item.atleta.observaciones}
                </Text>
              </View>
            ) : null}
          </ScrollView>

          {/* ACCIONES FOOTER */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.editBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                onClose();
                onEdit(item);
              }}
            >
              <Ionicons name="create-outline" size={17} color="#ffffff" />
              <Text style={styles.editBtnText}>Editar Expediente</Text>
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: { fontSize: 16, fontWeight: "bold" },
  headerSub: { fontSize: 11.5, marginTop: 1 },
  closeBtn: { padding: 6, borderRadius: 8 },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 18,
    gap: 14,
    paddingBottom: 25,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  avatarImg: { width: 62, height: 62, borderRadius: 31 },
  avatarPlaceholder: {
    width: 62,
    height: 62,
    borderRadius: 31,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { fontSize: 20, fontWeight: "bold" },
  profileInfo: { flex: 1 },
  nombre: { fontSize: 16, fontWeight: "bold" },
  cedula: { fontSize: 12, marginTop: 2 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 6 },
  tagPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagPillText: { fontSize: 10, fontWeight: "700" },
  sectionBox: { padding: 14, borderRadius: 14, borderWidth: 1 },
  sectionTitle: { fontSize: 13.5, fontWeight: "bold", marginBottom: 10 },
  grid2: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  fieldCol: {
    width: "48%",
  },
  grid3: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  tallaItem: { width: "30%" },
  fieldLabel: { fontSize: 10.5, fontWeight: "500" },
  fieldVal: { fontSize: 12.5, fontWeight: "700", marginTop: 2 },
  alergiaAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fee2e2",
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  alergiaText: { fontSize: 11.5, color: "#dc2626", fontWeight: "700", flex: 1 },
  repCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 6,
  },
  repNombre: { fontSize: 12.5, fontWeight: "700" },
  repMeta: { fontSize: 11, marginTop: 1 },
  legalBadge: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  legalBadgeText: { fontSize: 9.5, color: "#d97706", fontWeight: "700" },
  emptySubText: { fontSize: 11.5, fontStyle: "italic" },
  obsText: { fontSize: 12.5, lineHeight: 18 },
  footer: { padding: 14, borderTopWidth: 1 },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  editBtnText: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
});
