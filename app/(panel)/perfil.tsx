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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAlert } from "@/context/AlertContext";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import {
  PerfilData,
  PerfilService,
  PrefijoOption,
} from "@/services/perfil.service";

export default function PerfilScreen() {
  const notify = useAlert();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rolActivo, setRolActivo] = useState<string>("atleta");
  const [perfil, setPerfil] = useState<PerfilData | null>(null);
  const [prefijos, setPrefijos] = useState<PrefijoOption[]>([]);
  const [modalPrefijoVisible, setModalPrefijoVisible] = useState(false);

  // Estados de formulario
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [prefijoId, setPrefijoId] = useState<number | undefined>(undefined);
  const [telefonoNumero, setTelefonoNumero] = useState("");
  const [fotoNuevaUri, setFotoNuevaUri] = useState<string | null>(null);

  // Campos específicos
  const [observacionesAtleta, setObservacionesAtleta] = useState("");
  const [experienciaAnios, setExperienciaAnios] = useState("");
  const [certificaciones, setCertificaciones] = useState("");

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const rolGuardado = await AsyncStorage.getItem("rol_activo");
      setRolActivo(rolGuardado ? rolGuardado.toLowerCase().trim() : "atleta");

      const res = await PerfilService.getPerfil();
      const p = res.data;
      setPerfil(p);
      setPrefijos(res.prefijos_disponibles || []);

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

      // Adjuntar archivo de imagen si seleccionó una nueva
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

      // Ficha técnica según el modo activo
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
      <View style={styles.centerContainer}>
        <BackgroundWatermark opacity={0.06} />
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  const prefijoSeleccionado = prefijos.find((p) => p.id === prefijoId);
  const uriFotoMostrar = fotoNuevaUri || perfil?.foto_perfil_url;

  return (
    <View style={styles.container}>
      <BackgroundWatermark opacity={0.06} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* TARJETA CABECERA PERFIL */}
        <View style={styles.headerCard}>
          <View style={styles.avatarWrapper}>
            <TouchableOpacity
              style={styles.avatarCircle}
              onPress={handleSeleccionarFoto}
              activeOpacity={0.8}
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
                  color="#0284c7"
                />
              )}
            </TouchableOpacity>

            {/* BOTÓN CAMBIAR FOTO */}
            <TouchableOpacity
              style={styles.editPhotoBadge}
              onPress={handleSeleccionarFoto}
              activeOpacity={0.8}
            >
              <Ionicons name="camera" size={14} color="#ffffff" />
            </TouchableOpacity>
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>
              {perfil?.nombre} {perfil?.apellido}
            </Text>
            <Text style={styles.headerCedula}>{perfil?.cedula_completa}</Text>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.roleBadge,
                  esEntrenador
                    ? styles.roleBadgeEntrenador
                    : styles.roleBadgeAtleta,
                ]}
              >
                <Text
                  style={[
                    styles.roleBadgeText,
                    esEntrenador
                      ? styles.roleBadgeTextEntrenador
                      : styles.roleBadgeTextAtleta,
                  ]}
                >
                  MODO {rolActivo.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* SECCIÓN: INFORMACIÓN PERSONAL */}
        <Text style={styles.sectionTitle}>Información Personal</Text>
        <View style={styles.card}>
          <View style={styles.rowTwoInputs}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Nombre</Text>
              <TextInput
                style={styles.input}
                value={nombre}
                onChangeText={setNombre}
                placeholder="Nombre"
                placeholderTextColor="#94a3b8"
                editable={!saving}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Apellido</Text>
              <TextInput
                style={styles.input}
                value={apellido}
                onChangeText={setApellido}
                placeholder="Apellido"
                placeholderTextColor="#94a3b8"
                editable={!saving}
              />
            </View>
          </View>

          <Text style={styles.inputLabel}>Correo Electrónico</Text>
          <TextInput
            style={styles.input}
            value={correo}
            onChangeText={setCorreo}
            placeholder="correo@ejemplo.com"
            placeholderTextColor="#94a3b8"
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!saving}
          />

          <Text style={styles.inputLabel}>Teléfono</Text>
          <View style={styles.phoneContainer}>
            <TouchableOpacity
              style={styles.prefixSelector}
              onPress={() => setModalPrefijoVisible(true)}
              disabled={saving}
            >
              <Text style={styles.prefixText}>
                {prefijoSeleccionado ? prefijoSeleccionado.prefijo : "04XX"}
              </Text>
              <Ionicons name="chevron-down" size={14} color="#64748b" />
            </TouchableOpacity>
            <TextInput
              style={styles.phoneInput}
              value={String(telefonoNumero || "")}
              onChangeText={setTelefonoNumero}
              placeholder="1234567"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              maxLength={8}
              editable={!saving}
            />
          </View>

          <Text style={styles.inputLabel}>Dirección de Habitación</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={direccion}
            onChangeText={setDireccion}
            placeholder="Dirección completa"
            placeholderTextColor="#94a3b8"
            multiline
            editable={!saving}
          />
        </View>

        {/* SECCIÓN TÉCNICA: SOLO ATLETA */}
        {!esEntrenador && perfil?.atleta && (
          <>
            <Text style={styles.sectionTitle}>Ficha Técnica del Atleta</Text>
            <View style={styles.card}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoBlockLabel}>Disciplinas:</Text>
                <Text style={styles.infoBlockValue}>
                  {perfil.atleta.disciplinas.length > 0
                    ? perfil.atleta.disciplinas.join(", ")
                    : "Sin disciplinas asignadas"}
                </Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoBlockLabel}>Club / Instituto:</Text>
                <Text style={styles.infoBlockValue}>
                  {perfil.atleta.clubes.length > 0
                    ? perfil.atleta.clubes.join(", ")
                    : "No registrado en club"}
                </Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoBlockLabel}>Entrenador a Cargo:</Text>
                <Text style={styles.infoBlockValue}>
                  {perfil.atleta.entrenadores.length > 0
                    ? perfil.atleta.entrenadores.join(", ")
                    : "Sin entrenador asignado"}
                </Text>
              </View>

              <Text style={styles.inputLabel}>
                Observaciones / Notas Médicas
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={observacionesAtleta}
                onChangeText={setObservacionesAtleta}
                placeholder="Observaciones de entrenamiento o salud"
                placeholderTextColor="#94a3b8"
                multiline
                editable={!saving}
              />
            </View>
          </>
        )}

        {/* SECCIÓN TÉCNICA: SOLO ENTRENADOR */}
        {esEntrenador && perfil?.entrenador && (
          <>
            <Text style={styles.sectionTitle}>
              Ficha Técnica del Entrenador
            </Text>
            <View style={styles.card}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoBlockLabel}>Disciplina Principal:</Text>
                <Text style={styles.infoBlockValue}>
                  {perfil.entrenador.disciplina}
                </Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoBlockLabel}>Sedes de Trabajo:</Text>
                <Text style={styles.infoBlockValue}>
                  {perfil.entrenador.sedes.length > 0
                    ? perfil.entrenador.sedes.join(", ")
                    : "No asignadas"}
                </Text>
              </View>

              <Text style={styles.inputLabel}>Años de Experiencia</Text>
              <TextInput
                style={styles.input}
                value={experienciaAnios}
                onChangeText={setExperienciaAnios}
                placeholder="Ej: 5"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                editable={!saving}
              />

              <Text style={styles.inputLabel}>Certificaciones y Títulos</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={certificaciones}
                onChangeText={setCertificaciones}
                placeholder="Certificaciones o títulos deportivos"
                placeholderTextColor="#94a3b8"
                multiline
                editable={!saving}
              />
            </View>
          </>
        )}

        {/* BOTÓN GUARDAR CAMBIOS */}
        <TouchableOpacity
          style={[styles.saveButton, saving && { opacity: 0.6 }]}
          onPress={handleGuardar}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.saveButtonText}>Guardar Cambios</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* MODAL SELECCIÓN DE PREFIJO */}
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
          <View style={styles.prefixModalCard}>
            <Text style={styles.prefixModalTitle}>Selecciona tu Prefijo</Text>
            {prefijos.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.prefixOption,
                  prefijoId === item.id && styles.prefixOptionSelected,
                ]}
                onPress={() => {
                  setPrefijoId(item.id);
                  setModalPrefijoVisible(false);
                }}
              >
                <Text
                  style={[
                    styles.prefixOptionText,
                    prefijoId === item.id && styles.prefixOptionTextSelected,
                  ]}
                >
                  {item.prefijo}
                </Text>
                {prefijoId === item.id && (
                  <Ionicons name="checkmark-circle" size={18} color="#0284c7" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  centerContainer: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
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
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 16,
    shadowColor: "#0284c7",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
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
    backgroundColor: "#e0f2fe",
    borderWidth: 1.5,
    borderColor: "#93c5fd",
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
    backgroundColor: "#0284c7",
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
    elevation: 3,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
  },
  headerCedula: {
    fontSize: 12,
    color: "#64748b",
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
  roleBadgeAtleta: {
    backgroundColor: "#f0fdf4",
    borderColor: "#bbf7d0",
  },
  roleBadgeEntrenador: {
    backgroundColor: "#eff6ff",
    borderColor: "#bfdbfe",
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  roleBadgeTextAtleta: {
    color: "#16a34a",
  },
  roleBadgeTextEntrenador: {
    color: "#0284c7",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 8,
    marginTop: 10,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  rowTwoInputs: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: "#0f172a",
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
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    width: 85,
  },
  prefixText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
  phoneInput: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: "#0f172a",
  },
  infoBlock: {
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  infoBlockLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0284c7",
    marginBottom: 2,
  },
  infoBlockValue: {
    fontSize: 13,
    color: "#334155",
  },
  saveButton: {
    backgroundColor: "#0284c7",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 20,
    shadowColor: "#0284c7",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  prefixModalCard: {
    width: "100%",
    maxWidth: 280,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    elevation: 8,
  },
  prefixModalTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0f172a",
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
    backgroundColor: "#f8fafc",
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  prefixOptionSelected: {
    backgroundColor: "#eff6ff",
    borderColor: "#bae6fd",
  },
  prefixOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  prefixOptionTextSelected: {
    color: "#0284c7",
    fontWeight: "700",
  },
});
