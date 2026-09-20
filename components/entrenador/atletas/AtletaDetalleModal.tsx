import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { api } from "@/services/api";
import { AtletaApiService, AtletaItem } from "@/services/atleta.service";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import AtletaDetalleSkeleton from "./skeleton/AtletaDetalleSkeleton";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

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

const formatearNivelAcademico = (nivel?: string | null): string => {
  if (!nivel) return "N/D";
  const mapa: Record<string, string> = {
    primaria: "Primaria",
    secundaria: "Secundaria",
    bachillerato: "Bachillerato",
    universidad: "Universidad",
  };
  return (
    mapa[nivel.toLowerCase()] || nivel.charAt(0).toUpperCase() + nivel.slice(1)
  );
};

const formatearTurno = (turno?: string | null): string => {
  if (!turno) return "N/D";
  const mapa: Record<string, string> = {
    manana: "Mañana",
    tarde: "Tarde",
    integral: "Integral",
    noche: "Noche",
  };
  return (
    mapa[turno.toLowerCase()] || turno.charAt(0).toUpperCase() + turno.slice(1)
  );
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
  const [fotoPreviewVisible, setFotoPreviewVisible] = useState(false);

  useEffect(() => {
    if (visible && atleta?.id) {
      cargarDetalle(atleta.id);
    } else if (!visible) {
      setDetalle(null);
      setLoading(false);
      setFotoPreviewVisible(false);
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

  // Pull-to-refresh en segundo plano dentro del modal
  const recargarSilencioso = useCallback(async () => {
    if (atleta?.id) {
      try {
        const data = await AtletaApiService.obtener(atleta.id);
        setDetalle(data);
      } catch (error) {
        console.error("Error al refrescar detalle del atleta:", error);
      }
    }
  }, [atleta?.id]);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  const item = detalle || atleta;
  if (!visible || !item) return null;

  // Resolver URL de la foto en caso de ser relativa o absoluta
  const getFotoUrl = (foto?: string | null) => {
    if (!foto) return null;
    if (foto.startsWith("http://") || foto.startsWith("https://")) return foto;
    const baseUrl = (api.defaults.baseURL || "").replace(
      /\/api(\/v1)?\/?$/,
      "",
    );
    const cleanPath = foto.startsWith("storage/") ? foto : `storage/${foto}`;
    return `${baseUrl}/${cleanPath}`;
  };

  const fotoUrl = getFotoUrl(item.foto_perfil);
  const morfo = item.atleta?.morfologico;
  const representantes = item.atleta?.representantes || [];
  const disciplinas = item.atleta?.disciplinas || [];
  const academia = item.atleta?.academia;

  const clubList =
    (item.atleta as any)?.escuelasClubes ||
    (item.atleta as any)?.escuelas_clubes ||
    [];
  const nombreClub =
    clubList.length > 0
      ? clubList.map((c: any) => c.nombre_escuela).join(", ")
      : item.club_vinculado?.nombre || "Atleta Independiente / Sin Club";

  const entrenadores = (item.atleta as any)?.entrenadores || [];

  return (
    <>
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
                </View>
                <Text style={[styles.headerSub, { color: colors.subtext }]}>
                  Ficha técnica, académica y biomédica
                </Text>
              </View>
              <TouchableOpacity
                onPress={onClose}
                style={[styles.closeBtn, { backgroundColor: colors.inputBg }]}
              >
                <Ionicons name="close" size={20} color={colors.subtext} />
              </TouchableOpacity>
            </View>

            {/* CUERPO DEL EXPEDIENTE */}
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              refreshControl={refreshControl}
            >
              {loading && !detalle ? (
                <AtletaDetalleSkeleton />
              ) : (
                <>
                  {/* PERFIL PRINCIPAL */}
                  <View
                    style={[
                      styles.profileCard,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      activeOpacity={fotoUrl ? 0.75 : 1}
                      onPress={() => {
                        if (fotoUrl) setFotoPreviewVisible(true);
                      }}
                      style={styles.avatarTouchable}
                    >
                      {fotoUrl ? (
                        <View style={styles.avatarWrapper}>
                          <Image
                            source={{ uri: fotoUrl }}
                            style={styles.avatarImg}
                          />
                          <View
                            style={[
                              styles.zoomBadge,
                              { backgroundColor: colors.primary },
                            ]}
                          >
                            <Ionicons
                              name="scan-outline"
                              size={11}
                              color="#ffffff"
                            />
                          </View>
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.avatarPlaceholder,
                            { backgroundColor: colors.primarySoft },
                          ]}
                        >
                          <Text
                            style={[
                              styles.avatarText,
                              { color: colors.primary },
                            ]}
                          >
                            {item.nombre.charAt(0)}
                            {item.apellido.charAt(0)}
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>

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
                            style={[
                              styles.emptySubText,
                              { color: colors.subtext },
                            ]}
                          >
                            Sin disciplina asignada
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>

                  {/* 1. DATOS PERSONALES */}
                  <View
                    style={[
                      styles.sectionBox,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      <Ionicons
                        name="person-outline"
                        size={14}
                        color={colors.primary}
                      />{" "}
                      Datos Personales y Contacto
                    </Text>

                    <View style={styles.grid2}>
                      <View style={styles.fieldCol}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Edad / Nacimiento
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {item.edad} años (
                          {formatearFechaLegible(item.fecha_nacimiento)})
                        </Text>
                      </View>

                      <View style={styles.fieldCol}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Género
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {item.genero?.descripcion ||
                            item.genero?.nombre_genero ||
                            "No registrado"}
                        </Text>
                      </View>

                      <View style={[styles.fieldCol, { marginTop: 8 }]}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Contacto Telefónico
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {item.telefono_movil || "No registrado"}
                        </Text>
                      </View>

                      <View style={[styles.fieldCol, { marginTop: 8 }]}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Correo Electrónico
                        </Text>
                        <Text
                          style={[styles.fieldVal, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {item.correo || "No registrado"}
                        </Text>
                      </View>

                      <View style={{ width: "100%", marginTop: 8 }}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Comunidad / Sector
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {item.comunidad?.comunidad || "No registrado"}
                          {item.comunidad?.parroquia?.parroquia
                            ? ` (Pq. ${item.comunidad.parroquia.parroquia})`
                            : ""}
                        </Text>
                      </View>

                      <View style={{ width: "100%", marginTop: 8 }}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Dirección Específica
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {item.direccion || "No registrada"}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* 2. PERFIL ACADÉMICO */}
                  <View
                    style={[
                      styles.sectionBox,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      <Ionicons
                        name="school-outline"
                        size={15}
                        color="#8b5cf6"
                      />{" "}
                      Información Académica
                    </Text>

                    {academia ? (
                      <View style={styles.grid2}>
                        <View style={{ width: "100%", marginBottom: 8 }}>
                          <Text
                            style={[
                              styles.fieldLabel,
                              { color: colors.subtext },
                            ]}
                          >
                            Institución Educativa
                          </Text>
                          <Text
                            style={[styles.fieldVal, { color: colors.text }]}
                          >
                            {academia.institucion?.nombre_escuela ||
                              "No registrada"}
                          </Text>
                        </View>

                        <View style={styles.fieldCol}>
                          <Text
                            style={[
                              styles.fieldLabel,
                              { color: colors.subtext },
                            ]}
                          >
                            Nivel Académico
                          </Text>
                          <Text
                            style={[styles.fieldVal, { color: colors.text }]}
                          >
                            {formatearNivelAcademico(academia.nivel_academico)}
                          </Text>
                        </View>

                        <View style={styles.fieldCol}>
                          <Text
                            style={[
                              styles.fieldLabel,
                              { color: colors.subtext },
                            ]}
                          >
                            Grado / Año
                          </Text>
                          <Text
                            style={[styles.fieldVal, { color: colors.text }]}
                          >
                            {academia.grado || "No especificado"}
                          </Text>
                        </View>

                        <View style={[styles.fieldCol, { marginTop: 8 }]}>
                          <Text
                            style={[
                              styles.fieldLabel,
                              { color: colors.subtext },
                            ]}
                          >
                            Turno
                          </Text>
                          <Text
                            style={[styles.fieldVal, { color: colors.text }]}
                          >
                            {formatearTurno(academia.turno)}
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.emptyCardSub}>
                        <Ionicons
                          name="information-circle-outline"
                          size={16}
                          color={colors.subtext}
                        />
                        <Text
                          style={[
                            styles.emptySubText,
                            { color: colors.subtext },
                          ]}
                        >
                          Sin información académica registrada.
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* 3. ENTORNO DEPORTIVO */}
                  <View
                    style={[
                      styles.sectionBox,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      <Ionicons
                        name="shield-checkmark-outline"
                        size={15}
                        color="#0d9488"
                      />{" "}
                      Entorno Deportivo
                    </Text>

                    <View style={styles.grid2}>
                      <View style={{ width: "100%", marginBottom: 8 }}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Club o Escuela Deportiva
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {nombreClub}
                        </Text>
                      </View>

                      {entrenadores.length > 0 && (
                        <View style={{ width: "100%", marginTop: 2 }}>
                          <Text
                            style={[
                              styles.fieldLabel,
                              { color: colors.subtext, marginBottom: 4 },
                            ]}
                          >
                            Entrenador(es) Asignado(s)
                          </Text>
                          {entrenadores.map((ent: any, idx: number) => (
                            <Text
                              key={idx}
                              style={[
                                styles.fieldVal,
                                { color: colors.text, marginBottom: 2 },
                              ]}
                            >
                              •{" "}
                              {ent.persona
                                ? `${ent.persona.nombre} ${ent.persona.apellido}`
                                : "Entrenador"}{" "}
                              ({ent.pivot?.rol || "Principal"})
                            </Text>
                          ))}
                        </View>
                      )}
                    </View>
                  </View>

                  {/* 4. MORFOLOGÍA Y CONDICIÓN MÉDICA */}
                  <View
                    style={[
                      styles.sectionBox,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      <Ionicons
                        name="medkit-outline"
                        size={14}
                        color="#ef4444"
                      />{" "}
                      Morfología y Tallas
                    </Text>

                    {morfo?.alergico_medicamentos && (
                      <View style={styles.alergiaAlert}>
                        <Ionicons
                          name="alert-circle"
                          size={16}
                          color="#dc2626"
                        />
                        <Text style={styles.alergiaText}>
                          Alerta Médica:{" "}
                          {morfo.especificacion_alergia ||
                            "Alergia o condición especial"}
                        </Text>
                      </View>
                    )}

                    <View style={styles.grid3}>
                      <View style={styles.tallaItem}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Tipo Sangre
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {morfo?.tipo_sangre || "N/A"}
                        </Text>
                      </View>
                      <View style={styles.tallaItem}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Lateralidad
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {morfo?.lateralidad || "N/A"}
                        </Text>
                      </View>
                      <View style={styles.tallaItem}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Calzado
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {morfo?.talla_zapato || "-"}
                        </Text>
                      </View>
                      <View style={styles.tallaItem}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Franela
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {morfo?.talla_franela || "-"}
                        </Text>
                      </View>
                      <View style={styles.tallaItem}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Short
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {morfo?.talla_short || "-"}
                        </Text>
                      </View>
                      <View style={styles.tallaItem}>
                        <Text
                          style={[styles.fieldLabel, { color: colors.subtext }]}
                        >
                          Mono / Chaqueta
                        </Text>
                        <Text style={[styles.fieldVal, { color: colors.text }]}>
                          {morfo?.talla_mono || "-"} /{" "}
                          {morfo?.talla_chaqueta || "-"}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* 5. GRUPO FAMILIAR / REPRESENTANTES */}
                  <View
                    style={[
                      styles.sectionBox,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      <Ionicons
                        name="people-outline"
                        size={14}
                        color="#0284c7"
                      />{" "}
                      Representantes / Familiares ({representantes.length})
                    </Text>

                    {representantes.length === 0 ? (
                      <Text
                        style={[styles.emptySubText, { color: colors.subtext }]}
                      >
                        Sin representantes registrados.
                      </Text>
                    ) : (
                      representantes.map((rep, idx) => {
                        const telRep = rep.persona?.telefono;
                        const primerTel = Array.isArray(telRep)
                          ? telRep[0]
                          : telRep;
                        const telTexto = primerTel?.prefijo
                          ? `0${primerTel.prefijo.codigo_operadora}-${primerTel.numero}`
                          : primerTel?.numero
                            ? String(primerTel.numero)
                            : null;

                        return (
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
                              <Text
                                style={[
                                  styles.repNombre,
                                  { color: colors.text },
                                ]}
                              >
                                {rep.persona?.nombre} {rep.persona?.apellido}
                              </Text>
                              <Text
                                style={[
                                  styles.repMeta,
                                  { color: colors.subtext },
                                ]}
                              >
                                {rep.pivot?.parentesco || "Familiar"} • CI:{" "}
                                {rep.persona?.cedula || "N/A"}
                                {telTexto ? ` • Telf: ${telTexto}` : ""}
                              </Text>
                              {rep.profesion_oficio && (
                                <Text
                                  style={[
                                    styles.repMeta,
                                    { color: colors.subtext, marginTop: 1 },
                                  ]}
                                >
                                  Oficio: {rep.profesion_oficio}
                                </Text>
                              )}
                            </View>
                            {rep.pivot?.es_representante_legal && (
                              <View style={styles.legalBadge}>
                                <Text style={styles.legalBadgeText}>
                                  Rep. Legal
                                </Text>
                              </View>
                            )}
                          </View>
                        );
                      })
                    )}
                  </View>

                  {/* OBSERVACIONES TÉCNICAS */}
                  {item.atleta?.observaciones ? (
                    <View
                      style={[
                        styles.sectionBox,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.sectionTitle, { color: colors.text }]}
                      >
                        Observaciones Técnicas
                      </Text>
                      <Text style={[styles.obsText, { color: colors.subtext }]}>
                        {item.atleta.observaciones}
                      </Text>
                    </View>
                  ) : null}
                </>
              )}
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

      {/* MODAL PREVIEW DE FOTO EN TAMAÑO COMPLETO */}
      <Modal
        visible={fotoPreviewVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setFotoPreviewVisible(false)}
      >
        <View style={styles.previewOverlay}>
          <TouchableOpacity
            style={styles.previewBackdrop}
            activeOpacity={1}
            onPress={() => setFotoPreviewVisible(false)}
          />

          <View style={styles.previewContent}>
            <View style={styles.previewHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewNombre} numberOfLines={1}>
                  {item.nombre} {item.apellido}
                </Text>
                <Text style={styles.previewSub}>Foto de Perfil</Text>
              </View>
              <TouchableOpacity
                style={styles.previewCloseBtn}
                onPress={() => setFotoPreviewVisible(false)}
              >
                <Ionicons name="close" size={22} color="#ffffff" />
              </TouchableOpacity>
            </View>

            {fotoUrl && (
              <Image
                source={{ uri: fotoUrl }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>
    </>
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
  avatarTouchable: {
    position: "relative",
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarImg: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  zoomBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#ffffff",
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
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
  emptyCardSub: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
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
  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.88)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  previewBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  previewContent: {
    width: "100%",
    maxHeight: "85%",
    alignItems: "center",
    zIndex: 10,
  },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  previewNombre: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  previewSub: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 2,
  },
  previewCloseBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  previewImage: {
    width: "100%",
    height: SCREEN_HEIGHT * 0.55,
    borderRadius: 18,
  },
});
