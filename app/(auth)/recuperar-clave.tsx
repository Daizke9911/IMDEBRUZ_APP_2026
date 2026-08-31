import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Image,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAlert } from "@/context/AlertContext";
import { RecuperarService } from "@/services/recuperar.service";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

export default function RecuperarClaveScreen() {
  const router = useRouter();
  const notify = useAlert();

  // Pasos: 1 = Cédula, 2 = Pregunta Secreta, 3 = Nueva Contraseña
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);

  // Paso 1
  const [cedula, setCedula] = useState("");

  // Paso 2
  const [preguntaId, setPreguntaId] = useState<number | null>(null);
  const [preguntaTexto, setPreguntaTexto] = useState("");
  const [respuesta, setRespuesta] = useState("");

  // Paso 3
  const [tokenReset, setTokenReset] = useState("");
  const [emailUser, setEmailUser] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [mostrarPassword1, setMostrarPassword1] = useState(false);
  const [mostrarPassword2, setMostrarPassword2] = useState(false);

  // Validaciones de seguridad en tiempo real
  const tieneMinimo = password.length >= 8;
  const tieneMayuscula = /[A-Z]/.test(password);
  const tieneMinuscula = /[a-z]/.test(password);
  const tieneNumero = /[0-9]/.test(password);
  const tieneSimbolo = /[^A-Za-z0-9]/.test(password);
  const clavesCoinciden =
    password.length > 0 && password === passwordConfirmation;

  const calcularFuerza = () => {
    let score = 0;
    if (tieneMinimo) score += 20;
    if (tieneMayuscula) score += 20;
    if (tieneMinuscula) score += 20;
    if (tieneNumero) score += 20;
    if (tieneSimbolo) score += 20;
    return score;
  };

  const fuerza = calcularFuerza();
  const formularioValidoPaso3 = fuerza === 100 && clavesCoinciden;

  const handleBuscarPregunta = async () => {
    if (!cedula.trim()) {
      notify.warning("Atención", "Ingresa tu cédula de identidad.");
      return;
    }

    setLoading(true);
    try {
      const res = await RecuperarService.buscarPregunta(cedula.trim());
      setPreguntaId(res.pregunta_id);
      setPreguntaTexto(res.pregunta);
      setPaso(2);
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo consultar la cédula.";
      notify.error("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerificarRespuesta = async () => {
    if (!respuesta.trim() || !preguntaId) {
      notify.warning("Atención", "Ingresa tu respuesta de seguridad.");
      return;
    }

    setLoading(true);
    try {
      const res = await RecuperarService.verificarRespuesta(
        preguntaId,
        respuesta.trim(),
      );
      setTokenReset(res.token);
      setEmailUser(res.email);
      setPaso(3);
      notify.success(
        "¡Identidad Validada!",
        "Ahora ingresa tu nueva contraseña.",
      );
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "Respuesta de seguridad incorrecta.";
      notify.error("Error de Validación", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRestablecerClave = async () => {
    if (!formularioValidoPaso3) {
      notify.warning(
        "Contraseña Débil",
        "Asegúrate de cumplir todos los requisitos de seguridad.",
      );
      return;
    }

    setLoading(true);
    try {
      const res = await RecuperarService.restablecerClave({
        token: tokenReset,
        email: emailUser,
        password,
        password_confirmation: passwordConfirmation,
      });

      notify.success("¡Contraseña Actualizada!", res.message);
      router.replace("/(auth)/login");
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "No se pudo actualizar la contraseña.";
      notify.error("Error", msg);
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
      <BackgroundWatermark opacity={0.05} />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* CABECERA */}
            <View style={styles.topContainer}>
              <View style={styles.logoBadge}>
                <Image
                  source={require("@/assets/images/olympus_logo_borde_blanco.png")}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.title}>Recuperar Contraseña</Text>
              <Text style={styles.subtitle}>
                {paso === 1 &&
                  "Ingresa tu cédula para localizar tus preguntas de seguridad."}
                {paso === 2 &&
                  "Responde la pregunta de seguridad seleccionada al azar."}
                {paso === 3 &&
                  "Crea una contraseña segura que cumpla todos los estándares."}
              </Text>
            </View>

            {/* PASO 1: CÉDULA */}
            {paso === 1 && (
              <View style={styles.card}>
                <Text style={styles.inputLabel}>Cédula de Identidad</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ej: 28123456"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  value={cedula}
                  onChangeText={setCedula}
                  editable={!loading}
                  autoFocus
                />

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    loading && styles.buttonDisabled,
                  ]}
                  onPress={handleBuscarPregunta}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Continuar</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* PASO 2: PREGUNTA DE SEGURIDAD */}
            {paso === 2 && (
              <View style={styles.card}>
                <View style={styles.preguntaBox}>
                  <Text style={styles.preguntaLabel}>
                    Pregunta de Seguridad:
                  </Text>
                  <Text style={styles.preguntaTexto}>{preguntaTexto}</Text>
                </View>

                <Text style={styles.inputLabel}>Tu Respuesta Secreta</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa tu respuesta"
                  placeholderTextColor="#94a3b8"
                  value={respuesta}
                  onChangeText={setRespuesta}
                  editable={!loading}
                  autoFocus
                />

                <View style={styles.rowButtons}>
                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => setPaso(1)}
                    disabled={loading}
                  >
                    <Text style={styles.secondaryButtonText}>Volver</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      { flex: 1.6 },
                      loading && styles.buttonDisabled,
                    ]}
                    onPress={handleVerificarRespuesta}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <Text style={styles.primaryButtonText}>Validar</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* PASO 3: NUEVA CLAVE */}
            {paso === 3 && (
              <View style={styles.card}>
                <Text style={styles.inputLabel}>Nueva Contraseña</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Mínimo 8 caracteres"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!mostrarPassword1}
                    value={password}
                    onChangeText={setPassword}
                    editable={!loading}
                  />
                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setMostrarPassword1(!mostrarPassword1)}
                  >
                    <Ionicons
                      name={
                        mostrarPassword1 ? "eye-off-outline" : "eye-outline"
                      }
                      size={20}
                      color="#0284c7"
                    />
                  </TouchableOpacity>
                </View>

                {/* BARRA DE FUERZA */}
                <View style={styles.strengthTrack}>
                  <View
                    style={[
                      styles.strengthBar,
                      {
                        width: `${fuerza}%`,
                        backgroundColor:
                          fuerza <= 40
                            ? "#ef4444"
                            : fuerza <= 80
                              ? "#eab308"
                              : "#22c55e",
                      },
                    ]}
                  />
                </View>

                {/* LISTA DE REQUISITOS */}
                <View style={styles.requirementsCard}>
                  <Text style={styles.reqTitle}>Requisitos mínimos:</Text>
                  <View style={styles.reqItem}>
                    <Ionicons
                      name={
                        tieneMinimo ? "checkmark-circle" : "ellipse-outline"
                      }
                      size={15}
                      color={tieneMinimo ? "#16a34a" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.reqText,
                        tieneMinimo && styles.reqTextValid,
                      ]}
                    >
                      Al menos 8 caracteres
                    </Text>
                  </View>
                  <View style={styles.reqItem}>
                    <Ionicons
                      name={
                        tieneMayuscula ? "checkmark-circle" : "ellipse-outline"
                      }
                      size={15}
                      color={tieneMayuscula ? "#16a34a" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.reqText,
                        tieneMayuscula && styles.reqTextValid,
                      ]}
                    >
                      Una letra mayúscula (A-Z)
                    </Text>
                  </View>
                  <View style={styles.reqItem}>
                    <Ionicons
                      name={
                        tieneNumero ? "checkmark-circle" : "ellipse-outline"
                      }
                      size={15}
                      color={tieneNumero ? "#16a34a" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.reqText,
                        tieneNumero && styles.reqTextValid,
                      ]}
                    >
                      Al menos un número (0-9)
                    </Text>
                  </View>
                  <View style={styles.reqItem}>
                    <Ionicons
                      name={
                        tieneSimbolo ? "checkmark-circle" : "ellipse-outline"
                      }
                      size={15}
                      color={tieneSimbolo ? "#16a34a" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.reqText,
                        tieneSimbolo && styles.reqTextValid,
                      ]}
                    >
                      Un carácter especial (!@#$%...)
                    </Text>
                  </View>
                </View>

                <Text style={[styles.inputLabel, { marginTop: 12 }]}>
                  Confirmar Nueva Contraseña
                </Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Repite tu contraseña"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!mostrarPassword2}
                    value={passwordConfirmation}
                    onChangeText={setPasswordConfirmation}
                    editable={!loading}
                  />
                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setMostrarPassword2(!mostrarPassword2)}
                  >
                    <Ionicons
                      name={
                        mostrarPassword2 ? "eye-off-outline" : "eye-outline"
                      }
                      size={20}
                      color="#0284c7"
                    />
                  </TouchableOpacity>
                </View>

                {passwordConfirmation.length > 0 && !clavesCoinciden && (
                  <Text style={styles.errorText}>
                    Las contraseñas no coinciden.
                  </Text>
                )}

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    (!formularioValidoPaso3 || loading) &&
                      styles.buttonDisabled,
                    { marginTop: 16 },
                  ]}
                  onPress={handleRestablecerClave}
                  disabled={!formularioValidoPaso3 || loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      Restablecer Contraseña
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* BOTÓN REGRESAR AL LOGIN */}
            <TouchableOpacity
              style={styles.backToLoginBtn}
              onPress={() => router.replace("/(auth)/login")}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back-outline" size={16} color="#0369a1" />
              <Text style={styles.backToLoginText}>Regresar al Login</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBackground: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingVertical: 20,
    justifyContent: "center",
  },
  topContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  logoBadge: {
    width: 100,
    height: 100,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    elevation: 3,
  },
  logoImage: { width: "100%", height: "100%" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0f172a",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: "#64748b",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1.5,
    borderColor: "#bfdbfe",
    shadowColor: "#0284c7",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0f172a",
    marginBottom: 16,
  },
  preguntaBox: {
    backgroundColor: "#eff6ff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    marginBottom: 16,
  },
  preguntaLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0284c7",
    marginBottom: 4,
  },
  preguntaTexto: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0f172a",
    lineHeight: 20,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    borderRadius: 12,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0f172a",
  },
  eyeButton: { paddingHorizontal: 12, paddingVertical: 10 },
  strengthTrack: {
    height: 5,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    marginTop: 8,
    overflow: "hidden",
  },
  strengthBar: { height: "100%", borderRadius: 3 },
  requirementsCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginTop: 10,
    gap: 4,
  },
  reqTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 2,
  },
  reqItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  reqText: { fontSize: 11, color: "#64748b" },
  reqTextValid: { color: "#16a34a", fontWeight: "bold" },
  errorText: {
    fontSize: 11,
    color: "#dc2626",
    fontWeight: "600",
    marginTop: 4,
  },
  rowButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: "#0284c7",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
  },
  buttonDisabled: { opacity: 0.5 },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
  },
  backToLoginBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    gap: 6,
    paddingVertical: 8,
  },
  backToLoginText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0369a1",
  },
});
