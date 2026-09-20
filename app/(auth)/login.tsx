import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  ScrollView,
  Image,
  Linking,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { AuthService } from "@/services/auth.service";
import { AuthResponse } from "@/types/api";
import { BiometriaHelper } from "@/utils/biometria";
import { useAlert } from "@/context/AlertContext";

export default function LoginScreen() {
  const notify = useAlert();
  const router = useRouter();

  const [cedula, setCedula] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [soportaBiometria, setSoportaBiometria] = useState(false);

  // Estados para modales
  const [modalRolesVisible, setModalRolesVisible] = useState(false);
  const [modalInfoVisible, setModalInfoVisible] = useState(false);
  const [authDataTemp, setAuthDataTemp] = useState<AuthResponse | null>(null);

  // Verificar si hay token biométrico activo en el teléfono
  const verificarBiometria = async () => {
    if (Platform.OS === "web") {
      setSoportaBiometria(false);
      return;
    }

    const compatible = await BiometriaHelper.esCompatible();
    const tokenBiometrico = await SecureStore.getItemAsync("biometric_token");
    setSoportaBiometria(compatible && Boolean(tokenBiometrico));
  };

  useEffect(() => {
    verificarBiometria();
  }, []);

  const abrirEnlace = async (url: string) => {
    try {
      const compatible = await Linking.canOpenURL(url);
      if (compatible) {
        await Linking.openURL(url);
      } else {
        notify.warning("Aviso", "No se pudo abrir el enlace seleccionado.");
      }
    } catch {
      notify.error("Error", "Ocurrió un inconveniente al abrir la red social.");
    }
  };

  const navegarAlDashboard = (data: AuthResponse, rol: string) => {
    router.replace({
      pathname: "/(panel)/dashboard",
      params: {
        persona_id: data.persona?.id,
        nombre: data.persona?.nombre || data.persona?.nombres,
        apellido: data.persona?.apellido || data.persona?.apellidos,
        rol: rol,
      },
    });
  };

  const finalizarInicioSesion = async (
    rolSeleccionado: "entrenador" | "atleta",
    data: AuthResponse,
  ) => {
    try {
      if (data.token) {
        if (Platform.OS !== "web") {
          await SecureStore.setItemAsync("userToken", data.token);
        } else {
          localStorage.setItem("userToken", data.token);
        }
        await AsyncStorage.setItem("userToken", data.token);
      }

      // Persistencia de la lista de roles del usuario para el conmutador de interfaz
      if (data.user?.roles) {
        const rolesList = data.user.roles.map((r: string) =>
          r.toLowerCase().trim(),
        );
        await AsyncStorage.setItem("roles", JSON.stringify(rolesList));
      }

      if (data.persona) {
        await AsyncStorage.setItem("persona_id", data.persona.id.toString());
        await AsyncStorage.setItem(
          "nombre",
          data.persona.nombre || data.persona.nombres || "",
        );
        await AsyncStorage.setItem(
          "apellido",
          data.persona.apellido || data.persona.apellidos || "",
        );
      }

      await AsyncStorage.setItem("rol_activo", rolSeleccionado);
      setModalRolesVisible(false);

      // En entorno Web no se consulta ni se configura biometría
      if (Platform.OS === "web") {
        navegarAlDashboard(data, rolSeleccionado);
        return;
      }

      // Verificaciones para la consulta única de biometría en móvil
      const yaPreguntado = await AsyncStorage.getItem("biometria_preguntada");
      const esCompatible = await BiometriaHelper.esCompatible();
      const tokenBiometrico = await SecureStore.getItemAsync("biometric_token");

      if (esCompatible && !tokenBiometrico && !yaPreguntado && data.token) {
        await AsyncStorage.setItem("biometria_preguntada", "true");

        notify.showConfirm({
          title: "Acceso Biométrico",
          message:
            "¿Deseas activar el acceso con huella o rostro para entrar más rápido en tus próximos inicios de sesión?",
          cancelText: "Ahora no",
          confirmText: "Activar",
          onCancel: () => navegarAlDashboard(data, rolSeleccionado),
          onConfirm: async () => {
            const confirmado = await BiometriaHelper.autenticar(
              "Confirma tu huella o rostro para activar el acceso rápido",
            );
            if (confirmado) {
              await SecureStore.setItemAsync("biometric_token", data.token!);
              setSoportaBiometria(true);
              notify.success(
                "¡Biometría Activada!",
                "Acceso rápido habilitado.",
              );
            }
            navegarAlDashboard(data, rolSeleccionado);
          },
        });
      } else {
        navegarAlDashboard(data, rolSeleccionado);
      }
    } catch (error) {
      notify.error("Error", "Ocurrió un error al guardar la sesión.");
    }
  };

  const handleLoginBiometrico = async () => {
    if (Platform.OS === "web") return;

    const autenticado = await BiometriaHelper.autenticar(
      "Confirma tu huella o rostro para ingresar a IMDEBRUZ",
    );

    if (!autenticado) return;

    setLoading(true);
    try {
      const tokenBiometrico = await SecureStore.getItemAsync("biometric_token");
      if (!tokenBiometrico) {
        notify.error("Error", "No hay credenciales biométricas registradas.");
        setSoportaBiometria(false);
        return;
      }

      await SecureStore.setItemAsync("userToken", tokenBiometrico);
      await AsyncStorage.setItem("userToken", tokenBiometrico);

      const dataUser = await AuthService.getUser();

      const authData: AuthResponse = {
        success: true,
        token: tokenBiometrico,
        user: {
          id: dataUser.usuario.id,
          roles: dataUser.roles,
          cambiar_contrasena: true,
        },
        persona: {
          id: dataUser.usuario.persona?.id || 0,
          nombre:
            dataUser.usuario.persona?.nombres ||
            dataUser.usuario.persona?.nombre ||
            "",
          apellido:
            dataUser.usuario.persona?.apellidos ||
            dataUser.usuario.persona?.apellido ||
            "",
          cedula: dataUser.usuario.persona?.cedula || "",
        },
      };

      const roles = dataUser.roles.map((r) => r.toLowerCase());
      const esEntrenador = roles.includes("entrenador");
      const esAtleta = roles.includes("atleta");

      if (esEntrenador && esAtleta) {
        setAuthDataTemp(authData);
        setModalRolesVisible(true);
        return;
      }

      if (esEntrenador) {
        await finalizarInicioSesion("entrenador", authData);
        return;
      }

      if (esAtleta) {
        await finalizarInicioSesion("atleta", authData);
        return;
      }

      notify.error("Acceso Denegado", "Tu cuenta no posee permisos válidos.");
    } catch (error) {
      notify.warning(
        "Sesión Expirada",
        "Tu sesión ha caducado. Ingresa con tu cédula y contraseña.",
      );
      await SecureStore.deleteItemAsync("biometric_token");
      await SecureStore.deleteItemAsync("userToken");
      setSoportaBiometria(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!cedula.trim() || !password.trim()) {
      notify.warning(
        "Datos Incompletos",
        "Por favor ingresa tu cédula y contraseña.",
      );
      return;
    }

    setLoading(true);

    try {
      const data = await AuthService.login({
        cedula: cedula.trim(),
        password: password,
      });

      if (data.token) {
        if (Platform.OS !== "web") {
          await SecureStore.setItemAsync("userToken", data.token);
        } else {
          localStorage.setItem("userToken", data.token);
        }
        await AsyncStorage.setItem("userToken", data.token);
      }

      if (data.user?.cambiar_contrasena === false) {
        router.replace("/(auth)/cambiar-clave");
        return;
      }

      const roles = data.user?.roles.map((r) => r.toLowerCase()) || [];
      const esEntrenador = roles.includes("entrenador");
      const esAtleta = roles.includes("atleta");

      if (esEntrenador && esAtleta) {
        setAuthDataTemp(data);
        setModalRolesVisible(true);
        return;
      }

      if (esEntrenador) {
        await finalizarInicioSesion("entrenador", data);
        return;
      }

      if (esAtleta) {
        await finalizarInicioSesion("atleta", data);
        return;
      }

      notify.error(
        "Acceso Denegado",
        "Tu cuenta no posee permisos de atleta o entrenador para la app móvil.",
      );
    } catch (error: any) {
      let errorMessage = "No pudimos conectar con el servidor.";
      if (error.response?.data?.errors) {
        const firstKey = Object.keys(error.response.data.errors)[0];
        errorMessage = error.response.data.errors[firstKey][0];
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      notify.error("Error de Acceso", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#f0f9ff", "#e0f2fe", "#bae6fd"]}
      style={styles.gradientBackground}
    >
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <View style={styles.topAccentBar} />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topContainer}>
              <Image
                source={require("@/assets/images/logo_imdebruz_antorcha_azul.png")}
                style={styles.logoIconImage}
                resizeMode="contain"
              />
              <Image
                source={require("@/assets/images/imdebruz_texto.png")}
                style={styles.logoTextImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.formWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Cédula de Identidad"
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                value={cedula}
                onChangeText={setCedula}
                editable={!loading}
              />

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Contraseña"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!mostrarPassword}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setMostrarPassword(!mostrarPassword)}
                  disabled={loading}
                >
                  <Ionicons
                    name={mostrarPassword ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#0284c7"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[
                  styles.loginButton,
                  loading && styles.loginButtonDisabled,
                ]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.loginButtonText}>Ingresar</Text>
                )}
              </TouchableOpacity>

              {soportaBiometria && (
                <View style={styles.biometricContainer}>
                  <TouchableOpacity
                    style={styles.biometricCircle}
                    onPress={handleLoginBiometrico}
                    disabled={loading}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="finger-print" size={32} color="#0284c7" />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View>
              <View style={styles.bottomContainer}>
                <TouchableOpacity
                  style={styles.bottomOption}
                  onPress={() => router.push("/(auth)/recuperar-clave")}
                >
                  <Ionicons name="key-outline" size={16} color="#0369a1" />
                  <Text style={styles.bottomOptionText}>
                    ¿Olvidaste tu contraseña?
                  </Text>
                </TouchableOpacity>

                <View style={styles.bottomDivider} />

                <TouchableOpacity
                  style={styles.bottomOption}
                  onPress={() => setModalInfoVisible(true)}
                >
                  <Ionicons
                    name="information-circle-outline"
                    size={20}
                    color="#0369a1"
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.footerText}>Olympus 2026</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* MODAL DE INFORMACIÓN INSTITUCIONAL */}
        <Modal
          visible={modalInfoVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setModalInfoVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.infoIconContainer}>
                <Ionicons name="shield-checkmark" size={32} color="#0284c7" />
              </View>

              <Text style={styles.modalTitle}>IMDEBRUZ</Text>
              <Text style={styles.versionBadge}>
                Versión 1.0.0 (Olympus 2026)
              </Text>

              <Text style={styles.infoDescription}>
                Plataforma de gestión y seguimiento del rendimiento deportivo,
                físico y motivacional.
              </Text>

              <Text style={styles.socialHeader}>Redes Institucionales</Text>

              <View style={styles.socialList}>
                <TouchableOpacity
                  style={[styles.socialButton, styles.instagramBtn]}
                  onPress={() =>
                    abrirEnlace("https://www.instagram.com/imdebruzbruzual/")
                  }
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-instagram" size={20} color="#e1306c" />
                  <Text style={styles.socialButtonText}>Instagram</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.socialButton, styles.facebookBtn]}
                  onPress={() =>
                    abrirEnlace("https://www.facebook.com/imdebruz.bruzual.5/")
                  }
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-facebook" size={20} color="#1877f2" />
                  <Text style={styles.socialButtonText}>Facebook</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.socialButton, styles.tiktokBtn]}
                  onPress={() =>
                    abrirEnlace(
                      "https://www.tiktok.com/@imdebruz.bruzual?_r=1&_t=ZS-96p9EOEr8BF",
                    )
                  }
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-tiktok" size={20} color="#000000" />
                  <Text style={styles.socialButtonText}>TikTok</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.closeModalBtn}
                onPress={() => setModalInfoVisible(false)}
              >
                <Text style={styles.closeModalBtnText}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* MODAL DE SELECCIÓN DE ROL */}
        <Modal
          visible={modalRolesVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setModalRolesVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.roleModalCard}>
              {/* Icono Cabecera */}
              <View style={styles.roleModalHeaderIconBox}>
                <Ionicons name="swap-horizontal" size={26} color="#0284c7" />
              </View>

              <Text style={styles.roleModalTitle}>Selecciona tu Perfil</Text>
              {authDataTemp?.persona?.nombre ? (
                <Text style={styles.roleModalGreeting}>
                  ¡Hola, {authDataTemp.persona.nombre}!
                </Text>
              ) : null}
              <Text style={styles.roleModalSubtitle}>
                Posees doble credencial activa en el sistema. Elige cómo deseas
                ingresar en esta sesión:
              </Text>

              {/* OPCIÓN: ENTRENADOR */}
              <TouchableOpacity
                style={styles.roleCardOption}
                onPress={() =>
                  authDataTemp &&
                  finalizarInicioSesion("entrenador", authDataTemp)
                }
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#f0f9ff", "#e0f2fe"]}
                  style={[styles.roleCardGradient, { borderColor: "#7dd3fc" }]}
                >
                  <View
                    style={[
                      styles.roleCardIconContainer,
                      { backgroundColor: "#bae6fd" },
                    ]}
                  >
                    <Ionicons name="clipboard" size={24} color="#0284c7" />
                  </View>

                  <View style={styles.roleCardContent}>
                    <View style={styles.roleCardTitleRow}>
                      <Text style={styles.roleCardTitle}>Entrenador</Text>
                      <View
                        style={[
                          styles.roleCardBadge,
                          { backgroundColor: "#0284c7" },
                        ]}
                      >
                        <Text style={styles.roleCardBadgeText}>GESTIÓN</Text>
                      </View>
                    </View>
                    <Text style={styles.roleCardDescription}>
                      Planifica actividades, pasa asistencia y gestiona el
                      expediente de tus atletas.
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={18} color="#0284c7" />
                </LinearGradient>
              </TouchableOpacity>

              {/* OPCIÓN: ATLETA */}
              <TouchableOpacity
                style={styles.roleCardOption}
                onPress={() =>
                  authDataTemp && finalizarInicioSesion("atleta", authDataTemp)
                }
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={["#f0fdf4", "#dcfce7"]}
                  style={[styles.roleCardGradient, { borderColor: "#86efac" }]}
                >
                  <View
                    style={[
                      styles.roleCardIconContainer,
                      { backgroundColor: "#bbf7d0" },
                    ]}
                  >
                    <Ionicons name="fitness" size={24} color="#16a34a" />
                  </View>

                  <View style={styles.roleCardContent}>
                    <View style={styles.roleCardTitleRow}>
                      <Text style={styles.roleCardTitle}>Atleta</Text>
                      <View
                        style={[
                          styles.roleCardBadge,
                          { backgroundColor: "#16a34a" },
                        ]}
                      >
                        <Text style={styles.roleCardBadgeText}>DEPORTISTA</Text>
                      </View>
                    </View>
                    <Text style={styles.roleCardDescription}>
                      Consulta tu nutrición diaria, evaluaciones físicas, logros
                      y avance deportivo.
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={18} color="#16a34a" />
                </LinearGradient>
              </TouchableOpacity>

              {/* CANCELAR O REGRESAR */}
              <TouchableOpacity
                style={styles.roleModalCancelBtn}
                onPress={() => {
                  setModalRolesVisible(false);
                  setAuthDataTemp(null);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.roleModalCancelText}>Volver al inicio</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBackground: { flex: 1 },
  topAccentBar: { height: 4, backgroundColor: "#0284c7", width: "100%" },
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  topContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 12,
  },
  logoIconImage: {
    width: 95,
    height: 110,
    marginBottom: 2,
  },
  logoTextImage: {
    width: 270,
    height: 60,
  },
  formWrapper: { width: "100%", marginVertical: 10 },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#0f172a",
    marginBottom: 18,
    shadowColor: "#0284c7",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: "#0284c7",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#0f172a",
  },
  eyeButton: { paddingHorizontal: 14, paddingVertical: 12 },
  loginButton: {
    backgroundColor: "#0284c7",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#0284c7",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: { opacity: 0.7 },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  biometricContainer: { alignItems: "center", marginTop: 24 },
  biometricCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#38bdf8",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0284c7",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  bottomContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "rgba(255, 255, 255, 0.75)",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: "#bfdbfe",
  },
  bottomOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 6,
  },
  bottomOptionText: { color: "#0369a1", fontSize: 13, fontWeight: "600" },
  bottomDivider: { width: 1, height: 18, backgroundColor: "#93c5fd" },
  footerText: {
    textAlign: "center",
    marginTop: 14,
    fontSize: 12,
    fontWeight: "700",
    color: "#0369a1",
    letterSpacing: 1.2,
    opacity: 0.75,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    padding: 24,
    width: "100%",
    maxWidth: 380,
    elevation: 8,
    alignItems: "center",
  },
  infoIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0f172a",
    textAlign: "center",
  },
  versionBadge: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0284c7",
    backgroundColor: "#f0f9ff",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  infoDescription: {
    fontSize: 13,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 18,
  },
  socialHeader: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  socialList: { width: "100%", gap: 8, marginBottom: 20 },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
  },
  instagramBtn: { backgroundColor: "#fdf2f8", borderColor: "#fbcfe8" },
  facebookBtn: { backgroundColor: "#eff6ff", borderColor: "#bfdbfe" },
  tiktokBtn: { backgroundColor: "#f8fafc", borderColor: "#e2e8f0" },
  socialButtonText: { fontSize: 14, fontWeight: "600", color: "#1e293b" },
  closeModalBtn: {
    backgroundColor: "#0284c7",
    paddingVertical: 12,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  closeModalBtnText: { color: "#ffffff", fontSize: 15, fontWeight: "bold" },
  roleModalCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 22,
    width: "100%",
    maxWidth: 390,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 10,
  },
  roleModalHeaderIconBox: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#e0f2fe",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: "#bae6fd",
  },
  roleModalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    letterSpacing: -0.3,
  },
  roleModalGreeting: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0284c7",
    marginTop: 2,
    marginBottom: 4,
  },
  roleModalSubtitle: {
    fontSize: 12.5,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 18,
    lineHeight: 18,
    paddingHorizontal: 4,
  },
  roleCardOption: {
    width: "100%",
    marginBottom: 12,
    borderRadius: 16,
    overflow: "hidden",
  },
  roleCardGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  roleCardIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  roleCardContent: {
    flex: 1,
    paddingRight: 6,
  },
  roleCardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 3,
  },
  roleCardTitle: {
    fontSize: 15.5,
    fontWeight: "bold",
    color: "#0f172a",
  },
  roleCardBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 5,
  },
  roleCardBadgeText: {
    color: "#ffffff",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  roleCardDescription: {
    fontSize: 11.5,
    color: "#64748b",
    lineHeight: 16,
  },
  roleModalCancelBtn: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  roleModalCancelText: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
  },
});
