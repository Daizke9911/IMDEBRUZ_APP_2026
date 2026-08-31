import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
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

export default function LoginScreen() {
  const [cedula, setCedula] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [soportaBiometria, setSoportaBiometria] = useState(false);

  // Estados para modales
  const [modalRolesVisible, setModalRolesVisible] = useState(false);
  const [modalInfoVisible, setModalInfoVisible] = useState(false);
  const [authDataTemp, setAuthDataTemp] = useState<AuthResponse | null>(null);

  const router = useRouter();

  // Verificar si hay token biométrico activo en el teléfono
  const verificarBiometria = async () => {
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
        Alert.alert("Aviso", "No se pudo abrir el enlace seleccionado.");
      }
    } catch {
      Alert.alert("Error", "Ocurrió un inconveniente al abrir la red social.");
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
        await SecureStore.setItemAsync("userToken", data.token);
        await AsyncStorage.setItem("userToken", data.token);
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

      // Verificaciones para la consulta única
      const yaPreguntado = await AsyncStorage.getItem("biometria_preguntada");
      const esCompatible = await BiometriaHelper.esCompatible();
      const tokenBiometrico = await SecureStore.getItemAsync("biometric_token");

      // Solo se pregunta si el dispositivo es compatible, no tiene token y NUNCA se le ha preguntado
      if (esCompatible && !tokenBiometrico && !yaPreguntado && data.token) {
        // Marcamos inmediatamente como preguntado para que no vuelva a salir
        await AsyncStorage.setItem("biometria_preguntada", "true");

        Alert.alert(
          "Acceso Biométrico",
          "¿Deseas activar el acceso con huella o rostro para futuros inicios de sesión?",
          [
            {
              text: "Ahora no",
              style: "cancel",
              onPress: () => navegarAlDashboard(data, rolSeleccionado),
            },
            {
              text: "Activar",
              onPress: async () => {
                const confirmado = await BiometriaHelper.autenticar(
                  "Confirma tu huella o rostro para activar el acceso rápido",
                );
                if (confirmado) {
                  await SecureStore.setItemAsync(
                    "biometric_token",
                    data.token!,
                  );
                  setSoportaBiometria(true);
                }
                navegarAlDashboard(data, rolSeleccionado);
              },
            },
          ],
        );
      } else {
        navegarAlDashboard(data, rolSeleccionado);
      }
    } catch (error) {
      Alert.alert("Error", "Ocurrió un error al guardar la sesión.");
    }
  };

  const handleLoginBiometrico = async () => {
    const autenticado = await BiometriaHelper.autenticar(
      "Confirma tu huella o rostro para ingresar a IMDEBRUZ",
    );

    if (!autenticado) return;

    setLoading(true);
    try {
      const tokenBiometrico = await SecureStore.getItemAsync("biometric_token");
      if (!tokenBiometrico) {
        Alert.alert("Error", "No hay credenciales biométricas registradas.");
        setSoportaBiometria(false);
        return;
      }

      // Se reactiva el token de sesión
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

      Alert.alert("Acceso Denegado", "Tu cuenta no posee permisos válidos.");
    } catch (error) {
      Alert.alert(
        "Sesión expirada",
        "Tu sesión ha caducado. Por favor, ingresa con tu cédula y contraseña.",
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
      Alert.alert("Error", "Por favor, ingresa tu cédula y contraseña.");
      return;
    }

    setLoading(true);

    try {
      const data = await AuthService.login({
        cedula: cedula.trim(),
        password: password,
      });

      if (data.token) {
        await SecureStore.setItemAsync("userToken", data.token);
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

      Alert.alert(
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
      Alert.alert("Error de Acceso", errorMessage);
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
              <View style={styles.imagePlaceholder}>
                <Image
                  source={require("@/assets/images/logo_recordato_imdebruz_azul.png")}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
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
                  onPress={() =>
                    Alert.alert(
                      "Recuperar Contraseña",
                      "Por seguridad institucional, acércate a la coordinación de IMDEBRUZ o comunícate con tu administrador asignado para el restablecimiento de tu clave.",
                    )
                  }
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

        {/* MODAL DE INFORMACIÓN */}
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
                  onPress={() => abrirEnlace("https://instagram.com/imdebruz")}
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-instagram" size={20} color="#e1306c" />
                  <Text style={styles.socialButtonText}>Instagram</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.socialButton, styles.facebookBtn]}
                  onPress={() => abrirEnlace("https://facebook.com/imdebruz")}
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-facebook" size={20} color="#1877f2" />
                  <Text style={styles.socialButtonText}>Facebook</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.socialButton, styles.tiktokBtn]}
                  onPress={() => abrirEnlace("https://tiktok.com/@imdebruz")}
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
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Seleccionar Perfil</Text>
              <Text style={styles.modalSubtitle}>
                Posees múltiples roles activos en el sistema. ¿Cómo deseas
                ingresar?
              </Text>

              <TouchableOpacity
                style={[styles.roleButton, styles.entrenadorButton]}
                onPress={() =>
                  authDataTemp &&
                  finalizarInicioSesion("entrenador", authDataTemp)
                }
              >
                <Text style={styles.roleButtonIcon}>📋</Text>
                <View>
                  <Text style={styles.roleButtonTitle}>
                    Panel de Entrenador
                  </Text>
                  <Text style={styles.roleButtonDesc}>
                    Gestión deportiva y evaluaciones
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.roleButton, styles.atletaButton]}
                onPress={() =>
                  authDataTemp && finalizarInicioSesion("atleta", authDataTemp)
                }
              >
                <Text style={styles.roleButtonIcon}>🏃</Text>
                <View>
                  <Text style={styles.roleButtonTitle}>Panel de Atleta</Text>
                  <Text style={styles.roleButtonDesc}>
                    Seguimiento, motivación y métricas
                  </Text>
                </View>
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
    marginTop: 10,
    marginBottom: 10,
  },
  imagePlaceholder: {
    width: 240,
    height: 240,
    justifyContent: "center",
    alignItems: "center",
  },
  logoImage: { width: "100%", height: "100%" },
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
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 380,
    elevation: 6,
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
  modalSubtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  roleButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    width: "100%",
  },
  entrenadorButton: { backgroundColor: "#eff6ff", borderColor: "#3b82f6" },
  atletaButton: { backgroundColor: "#f0fdf4", borderColor: "#22c55e" },
  roleButtonIcon: { fontSize: 28, marginRight: 14 },
  roleButtonTitle: { fontSize: 16, fontWeight: "bold", color: "#0f172a" },
  roleButtonDesc: { fontSize: 12, color: "#64748b", marginTop: 2 },
});
