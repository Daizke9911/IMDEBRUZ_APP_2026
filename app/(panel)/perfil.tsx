import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Image,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAlert } from "@/context/AlertContext";
import { useTheme } from "@/context/ThemeContext";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import {
  PerfilData,
  PerfilService,
  PrefijoOption,
} from "@/services/perfil.service";
import PerfilSkeleton from "./skeleton/PerfilSkeleton";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface InfoItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string | null;
  colors: any;
}

function InfoItem({ icon, label, value, colors }: InfoItemProps) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <View
        style={[styles.infoRowIconBox, { backgroundColor: colors.primarySoft }]}
      >
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={styles.infoRowContent}>
        <Text style={[styles.infoRowLabel, { color: colors.subtext }]}>
          {label}
        </Text>
        <Text style={[styles.infoRowValue, { color: colors.text }]}>
          {value || "No especificado"}
        </Text>
      </View>
    </View>
  );
}

export default function PerfilScreen() {
  const notify = useAlert();
  const { colors, isDark } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editando, setEditando] = useState(false);
  const [rolActivo, setRolActivo] = useState<string>("atleta");
  const [perfil, setPerfil] = useState<PerfilData | null>(null);
  const [prefijos, setPrefijos] = useState<PrefijoOption[]>([]);
  const [modalPrefijoVisible, setModalPrefijoVisible] = useState(false);
  const [fotoPreviewVisible, setFotoPreviewVisible] = useState(false);

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [prefijoId, setPrefijoId] = useState<number | undefined>(undefined);
  const [telefonoNumero, setTelefonoNumero] = useState("");
  const [fotoNuevaUri, setFotoNuevaUri] = useState<string | null>(null);

  const [observacionesAtleta, setObservacionesAtleta] = useState("");
  const [experienciaAnios, setExperienciaAnios] = useState("");
  const [certificaciones, setCertificaciones] = useState("");

  const sincronizarFormulario = (p: PerfilData) => {
    setNombre(p.nombre || "");
    setApellido(p.apellido || "");
    setCorreo(p.correo || "");
    setDireccion(p.direccion || "");
    setPrefijoId(p.telefono?.prefijo_id ?? undefined);
    setTelefonoNumero(p.telefono?.numero ? String(p.telefono.numero) : "");
    setFotoNuevaUri(null);

    if (p.atleta) {
      setObservacionesAtleta(p.atleta.observaciones || "");
    }
    if (p.entrenador) {
      setExperienciaAnios(
        p.entrenador.experiencia_anios !== null &&
          p.entrenador.experiencia_anios !== undefined
          ? String(p.entrenador.experiencia_anios)
          : "",
      );
      setCertificaciones(p.entrenador.certificaciones || "");
    }
  };

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const rolGuardado = await AsyncStorage.getItem("rol_activo");
      setRolActivo(rolGuardado ? rolGuardado.toLowerCase().trim() : "atleta");

      const res = await PerfilService.getPerfil();
      const p = res.data;
      setPerfil(p);
      setPrefijos(res.prefijos_disponibles || []);
      sincronizarFormulario(p);
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo cargar el perfil.";
      notify.error("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleSeleccionarFoto = async () => {
    if (!editando) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      notify.warning(
        "Permiso Denegado",
        "Se necesita acceso a la galería para cambiar tu foto de perfil.",
      );
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled && resultado.assets[0]?.uri) {
      setFotoNuevaUri(resultado.assets[0].uri);
    }
  };

  const handleCancelarEdicion = () => {
    if (perfil) {
      sincronizarFormulario(perfil);
    }
    setEditando(false);
  };

  const esEntrenador = rolActivo === "entrenador";

  const handleGuardar = async () => {
    if (!nombre.trim() || !apellido.trim() || !correo.trim()) {
      notify.warning(
        "Datos Requeridos",
        "Nombre, apellido y correo son obligatorios.",
      );
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("nombre", nombre.trim());
      formData.append("apellido", apellido.trim());
      formData.append("correo", correo.trim());
      formData.append("direccion", direccion.trim());

      if (prefijoId) {
        formData.append("prefijo_id", String(prefijoId));
      }
      if (telefonoNumero.trim()) {
        formData.append("telefono", telefonoNumero.trim());
      }

      if (fotoNuevaUri) {
        const nombreArchivo = fotoNuevaUri.split("/").pop() || "perfil.jpg";
        const extension = nombreArchivo.split(".").pop() || "jpg";
        const tipoMime = `image/${extension === "jpg" ? "jpeg" : extension}`;

        formData.append("foto_perfil", {
          uri: fotoNuevaUri,
          name: nombreArchivo,
          type: tipoMime,
        } as any);
      }

      if (!esEntrenador && perfil?.atleta) {
        formData.append("observaciones_atleta", observacionesAtleta.trim());
      }

      if (esEntrenador && perfil?.entrenador) {
        if (experienciaAnios.trim()) {
          formData.append("experiencia_anios", experienciaAnios.trim());
        }
        formData.append("certificaciones", certificaciones.trim());
      }

      const res = await PerfilService.updatePerfil(formData);
      notify.success("¡Perfil Actualizado!", res.message);

      await AsyncStorage.setItem("nombre", nombre.trim());
      await AsyncStorage.setItem("apellido", apellido.trim());

      if (fotoNuevaUri) {
        await AsyncStorage.setItem("foto_perfil_url", fotoNuevaUri);
      }

      setEditando(false);
      cargarDatos();
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudieron guardar los cambios.";
      notify.error("Error al Guardar", msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <LinearGradient colors={colors.screenGradient} style={styles.container}>
        <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <PerfilSkeleton />
        </ScrollView>
      </LinearGradient>
    );
  }

  const prefijoSeleccionado = prefijos.find((p) => p.id === prefijoId);
  const uriFotoMostrar = fotoNuevaUri || perfil?.foto_perfil_url;

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* CABECERA PERFIL */}
        <View
          style={[
            styles.headerCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.avatarWrapper}>
            <TouchableOpacity
              style={[
                styles.avatarCircle,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => {
                if (editando) {
                  handleSeleccionarFoto();
                } else if (uriFotoMostrar) {
                  setFotoPreviewVisible(true);
                }
              }}
              activeOpacity={editando || uriFotoMostrar ? 0.8 : 1}
              disabled={!editando && !uriFotoMostrar}
            >
              {uriFotoMostrar ? (
                <Image
                  source={{ uri: uriFotoMostrar }}
                  style={styles.avatarImage}
                />
              ) : (
                <Ionicons
                  name={esEntrenador ? "clipboard" : "person"}
                  size={36}
                  color={colors.primary}
                />
              )}
            </TouchableOpacity>

            {editando ? (
              <TouchableOpacity
                style={[
                  styles.editPhotoBadge,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleSeleccionarFoto}
                activeOpacity={0.8}
              >
                <Ionicons name="camera" size={13} color="#ffffff" />
              </TouchableOpacity>
            ) : uriFotoMostrar ? (
              <TouchableOpacity
                style={[
                  styles.zoomPhotoBadge,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => setFotoPreviewVisible(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="scan-outline" size={11} color="#ffffff" />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.headerInfo}>
            <Text style={[styles.headerName, { color: colors.text }]}>
              {perfil?.nombre} {perfil?.apellido}
            </Text>
            <Text style={[styles.headerCedula, { color: colors.subtext }]}>
              {perfil?.nombre_nacionalidad
                ? `${perfil.nombre_nacionalidad.toUpperCase()}-${perfil.cedula}`
                : perfil?.cedula_completa
                  ? perfil.cedula_completa.toUpperCase()
                  : ""}
            </Text>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.roleBadge,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.roleBadgeText, { color: colors.primary }]}>
                  {rolActivo.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* MODO SOLO VISTA */}
        {!editando ? (
          <>
            {/* 1. INFORMACIÓN PERSONAL */}
            <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
              Información Personal
            </Text>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <InfoItem
                icon="person-outline"
                label="Nombre"
                value={perfil?.nombre}
                colors={colors}
              />
              <InfoItem
                icon="person-outline"
                label="Apellido"
                value={perfil?.apellido}
                colors={colors}
              />
              <InfoItem
                icon="flag-outline"
                label="Nacionalidad"
                value={
                  perfil?.nombre_nacionalidad
                    ? perfil.nombre_nacionalidad.toUpperCase()
                    : "V"
                }
                colors={colors}
              />
              <InfoItem
                icon="mail-outline"
                label="Correo Electrónico"
                value={perfil?.correo}
                colors={colors}
              />
              <InfoItem
                icon="call-outline"
                label="Teléfono"
                value={perfil?.telefono?.completo || "No registrado"}
                colors={colors}
              />
              <InfoItem
                icon="location-outline"
                label="Dirección de Habitación"
                value={perfil?.direccion}
                colors={colors}
              />
              <InfoItem
                icon="map-outline"
                label="Comunidad / Sector"
                value={perfil?.comunidad}
                colors={colors}
              />
              <InfoItem
                icon="navigate-outline"
                label="Parroquia"
                value={perfil?.parroquia}
                colors={colors}
              />
            </View>

            {/* SECCIONES PARA ATLETA */}
            {!esEntrenador && perfil?.atleta && (
              <>
                {/* 2. FICHA TÉCNICA DEL ATLETA (DEPORTIVA) */}
                <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                  Ficha Deportiva
                </Text>
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <InfoItem
                    icon="barbell-outline"
                    label="Disciplinas"
                    value={
                      perfil.atleta.disciplinas.length > 0
                        ? perfil.atleta.disciplinas.join(", ")
                        : "Sin disciplinas asignadas"
                    }
                    colors={colors}
                  />
                  <InfoItem
                    icon="shield-outline"
                    label="Club / Escuela"
                    value={
                      perfil.atleta.clubes.length > 0
                        ? perfil.atleta.clubes.join(", ")
                        : "No registrado en club"
                    }
                    colors={colors}
                  />
                  <InfoItem
                    icon="people-outline"
                    label="Entrenador a Cargo"
                    value={
                      perfil.atleta.entrenadores.length > 0
                        ? perfil.atleta.entrenadores.join(", ")
                        : "Sin entrenador asignado"
                    }
                    colors={colors}
                  />
                  <InfoItem
                    icon="document-text-outline"
                    label="Observaciones"
                    value={perfil.atleta.observaciones}
                    colors={colors}
                  />
                </View>

                {/* 3. INFORMACIÓN ACADÉMICA */}
                <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                  Información Académica
                </Text>
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  {perfil.atleta.academia ? (
                    <>
                      <InfoItem
                        icon="business-outline"
                        label="Plantel Educativo"
                        value={perfil.atleta.academia.institucion}
                        colors={colors}
                      />
                      <InfoItem
                        icon="school-outline"
                        label="Nivel Académico"
                        value={perfil.atleta.academia.nivel_academico}
                        colors={colors}
                      />
                      <InfoItem
                        icon="book-outline"
                        label="Grado / Año"
                        value={perfil.atleta.academia.grado}
                        colors={colors}
                      />
                      <InfoItem
                        icon="time-outline"
                        label="Turno de Clases"
                        value={perfil.atleta.academia.turno}
                        colors={colors}
                      />
                    </>
                  ) : (
                    <Text
                      style={[
                        styles.emptySectionNote,
                        { color: colors.subtext },
                      ]}
                    >
                      No se ha registrado información escolar para este atleta.
                    </Text>
                  )}
                </View>

                {/* 4. MORFOLOGÍA Y CONDICIÓN MÉDICA */}
                <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                  Morfología y Salud
                </Text>
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  {perfil.atleta.morfologico ? (
                    <>
                      <InfoItem
                        icon="water-outline"
                        label="Tipo de Sangre"
                        value={perfil.atleta.morfologico.tipo_sangre}
                        colors={colors}
                      />
                      <InfoItem
                        icon="body-outline"
                        label="Lateralidad"
                        value={perfil.atleta.morfologico.lateralidad}
                        colors={colors}
                      />
                      <InfoItem
                        icon="shirt-outline"
                        label="Tallas de Indumentaria"
                        value={`Calzado: ${perfil.atleta.morfologico.talla_zapato || "N/A"} • Franela: ${perfil.atleta.morfologico.talla_franela || "N/A"} • Short: ${perfil.atleta.morfologico.talla_short || "N/A"} • Mono: ${perfil.atleta.morfologico.talla_mono || "N/A"}`}
                        colors={colors}
                      />
                      <InfoItem
                        icon="medkit-outline"
                        label="Alergias o Condiciones"
                        value={
                          perfil.atleta.morfologico.alergico_medicamentos
                            ? `Sí reporta: ${perfil.atleta.morfologico.especificacion_alergia || "No especificada"}`
                            : "No reporta alergias conocidas"
                        }
                        colors={colors}
                      />
                    </>
                  ) : (
                    <Text
                      style={[
                        styles.emptySectionNote,
                        { color: colors.subtext },
                      ]}
                    >
                      No hay datos morfológicos registrados.
                    </Text>
                  )}
                </View>

                {/* 5. GRUPO FAMILIAR Y REPRESENTANTES */}
                <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                  Grupo Familiar / Representantes
                </Text>
                <View style={{ gap: 8, marginBottom: 14 }}>
                  {perfil.atleta.representantes &&
                  perfil.atleta.representantes.length > 0 ? (
                    perfil.atleta.representantes.map((rep) => (
                      <View
                        key={rep.id}
                        style={[
                          styles.card,
                          styles.repCard,
                          {
                            backgroundColor: colors.card,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <View style={styles.repHeaderRow}>
                          <View style={{ flex: 1 }}>
                            <Text
                              style={[styles.repNombre, { color: colors.text }]}
                            >
                              {rep.nombre}
                            </Text>
                            <Text
                              style={[
                                styles.repCedula,
                                { color: colors.subtext },
                              ]}
                            >
                              C.I. {rep.cedula ? rep.cedula.toUpperCase() : ""}
                            </Text>
                          </View>
                          <View style={{ alignItems: "flex-end", gap: 4 }}>
                            <View
                              style={[
                                styles.parentescoBadge,
                                { backgroundColor: colors.primarySoft },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.parentescoText,
                                  { color: colors.primary },
                                ]}
                              >
                                {rep.parentesco.toUpperCase()}
                              </Text>
                            </View>
                            {rep.es_representante_legal && (
                              <View style={styles.legalBadge}>
                                <Ionicons
                                  name="checkmark-circle"
                                  size={10}
                                  color="#16a34a"
                                />
                                <Text style={styles.legalBadgeText}>
                                  Representante Legal
                                </Text>
                              </View>
                            )}
                          </View>
                        </View>

                        <View
                          style={[
                            styles.repDivider,
                            { backgroundColor: colors.border },
                          ]}
                        />

                        <View style={styles.repInfoRow}>
                          <View style={{ flex: 1 }}>
                            <Text
                              style={[
                                styles.repInfoLabel,
                                { color: colors.subtext },
                              ]}
                            >
                              Contacto Telefónico
                            </Text>
                            <Text
                              style={[
                                styles.repInfoVal,
                                { color: colors.text },
                              ]}
                            >
                              {rep.telefono}
                            </Text>
                          </View>
                          {rep.profesion_oficio ? (
                            <View style={{ flex: 1 }}>
                              <Text
                                style={[
                                  styles.repInfoLabel,
                                  { color: colors.subtext },
                                ]}
                              >
                                Profesión u Oficio
                              </Text>
                              <Text
                                style={[
                                  styles.repInfoVal,
                                  { color: colors.text },
                                ]}
                              >
                                {rep.profesion_oficio}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    ))
                  ) : (
                    <View
                      style={[
                        styles.card,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.emptySectionNote,
                          { color: colors.subtext },
                        ]}
                      >
                        No hay familiares o representantes registrados en el
                        expediente.
                      </Text>
                    </View>
                  )}
                </View>
              </>
            )}

            {esEntrenador && perfil?.entrenador && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                  Ficha Técnica del Entrenador
                </Text>
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <InfoItem
                    icon="trophy-outline"
                    label="Disciplina Principal"
                    value={perfil.entrenador.disciplina}
                    colors={colors}
                  />
                  <InfoItem
                    icon="business-outline"
                    label="Sedes / Clubes"
                    value={
                      perfil.entrenador.sedes.length > 0
                        ? perfil.entrenador.sedes.join(", ")
                        : "No asignadas"
                    }
                    colors={colors}
                  />
                  <InfoItem
                    icon="time-outline"
                    label="Años de Experiencia"
                    value={
                      perfil.entrenador.experiencia_anios !== null
                        ? `${perfil.entrenador.experiencia_anios} años`
                        : "No especificado"
                    }
                    colors={colors}
                  />
                  <InfoItem
                    icon="ribbon-outline"
                    label="Certificaciones"
                    value={perfil.entrenador.certificaciones}
                    colors={colors}
                  />
                </View>
              </>
            )}

            <TouchableOpacity
              style={[
                styles.primaryActionButton,
                {
                  backgroundColor: colors.primary,
                  shadowColor: colors.primary,
                },
              ]}
              onPress={() => setEditando(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="create-outline" size={18} color="#ffffff" />
              <Text style={styles.primaryActionButtonText}>
                Actualizar Datos
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          /* MODO EDICIÓN */
          <>
            <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
              Editar Información Personal
            </Text>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.rowTwoInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                    Nombre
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
                    value={nombre}
                    onChangeText={setNombre}
                    placeholder="Nombre"
                    placeholderTextColor={colors.subtext}
                    editable={!saving}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                    Apellido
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
                    value={apellido}
                    onChangeText={setApellido}
                    placeholder="Apellido"
                    placeholderTextColor={colors.subtext}
                    editable={!saving}
                  />
                </View>
              </View>

              <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                Correo Electrónico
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
                value={correo}
                onChangeText={setCorreo}
                placeholder="correo@ejemplo.com"
                placeholderTextColor={colors.subtext}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!saving}
              />

              <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                Teléfono
              </Text>
              <View style={styles.phoneContainer}>
                <TouchableOpacity
                  style={[
                    styles.prefixSelector,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setModalPrefijoVisible(true)}
                  disabled={saving}
                >
                  <Text style={[styles.prefixText, { color: colors.text }]}>
                    {prefijoSeleccionado ? prefijoSeleccionado.prefijo : "04XX"}
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={14}
                    color={colors.subtext}
                  />
                </TouchableOpacity>
                <TextInput
                  style={[
                    styles.phoneInput,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  value={String(telefonoNumero || "")}
                  onChangeText={setTelefonoNumero}
                  placeholder="1234567"
                  placeholderTextColor={colors.subtext}
                  keyboardType="phone-pad"
                  maxLength={8}
                  editable={!saving}
                />
              </View>

              <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                Dirección de Habitación
              </Text>
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={direccion}
                onChangeText={setDireccion}
                placeholder="Dirección completa"
                placeholderTextColor={colors.subtext}
                multiline
                editable={!saving}
              />
            </View>

            {!esEntrenador && perfil?.atleta && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                  Editar Ficha del Atleta
                </Text>
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                    Observaciones / Notas Médicas
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      styles.textArea,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    value={observacionesAtleta}
                    onChangeText={setObservacionesAtleta}
                    placeholder="Observaciones de salud o rendimiento"
                    placeholderTextColor={colors.subtext}
                    multiline
                    editable={!saving}
                  />
                </View>
              </>
            )}

            {esEntrenador && perfil?.entrenador && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
                  Editar Ficha del Entrenador
                </Text>
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                    Años de Experiencia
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
                    value={experienciaAnios}
                    onChangeText={setExperienciaAnios}
                    placeholder="Ej: 5"
                    placeholderTextColor={colors.subtext}
                    keyboardType="numeric"
                    editable={!saving}
                  />

                  <Text style={[styles.inputLabel, { color: colors.subtext }]}>
                    Certificaciones y Títulos
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      styles.textArea,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    value={certificaciones}
                    onChangeText={setCertificaciones}
                    placeholder="Títulos o especializaciones"
                    placeholderTextColor={colors.subtext}
                    multiline
                    editable={!saving}
                  />
                </View>
              </>
            )}

            <View style={styles.editActionRow}>
              <TouchableOpacity
                style={[
                  styles.cancelButton,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={handleCancelarEdicion}
                disabled={saving}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.cancelButtonText, { color: colors.subtext }]}
                >
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  {
                    backgroundColor: colors.primary,
                    shadowColor: colors.primary,
                  },
                  saving && { opacity: 0.6 },
                ]}
                onPress={handleGuardar}
                disabled={saving}
                activeOpacity={0.8}
              >
                {saving ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Guardar</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      {/* MODAL PREFIJO */}
      <Modal
        visible={modalPrefijoVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalPrefijoVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setModalPrefijoVisible(false)}
        >
          <View
            style={[
              styles.prefixModalCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.prefixModalTitle, { color: colors.text }]}>
              Selecciona tu Prefijo
            </Text>
            {prefijos.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.prefixOption,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                  prefijoId === item.id && {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={() => {
                  setPrefijoId(item.id);
                  setModalPrefijoVisible(false);
                }}
              >
                <Text
                  style={[
                    styles.prefixOptionText,
                    { color: colors.text },
                    prefijoId === item.id && {
                      color: colors.primary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {item.prefijo}
                </Text>
                {prefijoId === item.id && (
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* MODAL PREVISUALIZACIÓN DE FOTO EN TAMAÑO COMPLETO */}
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
                  {perfil?.nombre} {perfil?.apellido}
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

            {uriFotoMostrar && (
              <Image
                source={{ uri: uriFotoMostrar }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  scrollArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    padding: 16,
    paddingBottom: 95,
  },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarWrapper: {
    position: "relative",
    marginRight: 14,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  editPhotoBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
    elevation: 3,
  },
  zoomPhotoBadge: {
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
    elevation: 3,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  headerCedula: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: "600",
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 6,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 6,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  infoRowIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    marginTop: 2,
  },
  infoRowContent: {
    flex: 1,
  },
  infoRowLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 2,
  },
  infoRowValue: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  emptySectionNote: {
    fontSize: 12.5,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 6,
  },
  repCard: {
    padding: 14,
    marginBottom: 8,
  },
  repHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  repNombre: {
    fontSize: 14,
    fontWeight: "bold",
  },
  repCedula: {
    fontSize: 11.5,
    marginTop: 2,
  },
  parentescoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  parentescoText: {
    fontSize: 10,
    fontWeight: "800",
  },
  legalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  legalBadgeText: {
    fontSize: 9.5,
    color: "#16a34a",
    fontWeight: "700",
  },
  repDivider: {
    height: 1,
    marginVertical: 10,
  },
  repInfoRow: {
    flexDirection: "row",
    gap: 12,
  },
  repInfoLabel: {
    fontSize: 10.5,
    fontWeight: "600",
    marginBottom: 2,
  },
  repInfoVal: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  primaryActionButton: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  primaryActionButtonText: {
    color: "#ffffff",
    fontSize: 14.5,
    fontWeight: "bold",
  },
  editActionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 14.5,
    fontWeight: "bold",
  },
  saveButton: {
    flex: 1.5,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 14.5,
    fontWeight: "bold",
  },
  rowTwoInputs: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    marginBottom: 10,
  },
  textArea: {
    minHeight: 65,
    textAlignVertical: "top",
  },
  phoneContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  prefixSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    width: 85,
  },
  prefixText: {
    fontSize: 14,
    fontWeight: "600",
  },
  phoneInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  prefixModalCard: {
    width: "100%",
    maxWidth: 280,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    elevation: 8,
  },
  prefixModalTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  prefixOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
  },
  prefixOptionText: {
    fontSize: 14,
    fontWeight: "600",
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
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
