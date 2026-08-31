import React, { useState } from "react";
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
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService } from "@/services/auth.service";

export default function CambiarClaveScreen() {
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword1, setShowPassword1] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Evaluaciones de los requisitos
  const hasLength = password.length >= 8;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  // Cálculo del porcentaje de fuerza (0 - 100)
  const strength =
    (hasLength ? 20 : 0) +
    (hasLower ? 20 : 0) +
    (hasUpper ? 20 : 0) +
    (hasNumber ? 20 : 0) +
    (hasSpecial ? 20 : 0);

  // Color reactivo de la barra de fuerza en tonos azules
  const getBarColor = () => {
    if (strength <= 40) return "#ef4444"; // Rojo si es débil
    if (strength <= 80) return "#f59e0b"; // Ámbar si es media
    return "#0284c7"; // Azul cielo principal al completarse
  };

  // Validación de coincidencia de confirmación
  const isConfirmationMatching =
    passwordConfirmation !== "" && password === passwordConfirmation;

  // Habilitación del botón: fuerza al 100% y claves idénticas
  const isFormValid = strength === 100 && isConfirmationMatching;

  const handleCambiarClave = async () => {
    if (!isFormValid) return;

    setLoading(true);

    try {
      await AuthService.forzarCambioClave({
        password: password,
        password_confirmation: passwordConfirmation,
      });

      Alert.alert(
        "¡Contraseña actualizada!",
        "Tu clave de acceso ha sido actualizada. Ingresa con tu nueva clave.",
        [
          {
            text: "Continuar",
            onPress: async () => {
              await SecureStore.deleteItemAsync("userToken");
              await AsyncStorage.clear();
              router.replace("/(auth)/login");
            },
          },
        ],
      );
    } catch (error: any) {
      console.error(error);
      let errorMessage = "No se pudo actualizar la contraseña.";
      if (error.response?.data?.errors?.password) {
        errorMessage = error.response.data.errors.password[0];
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      Alert.alert("Validación de Seguridad", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelarYSalir = async () => {
    await SecureStore.deleteItemAsync("userToken");
    await AsyncStorage.clear();
    router.replace("/(auth)/login");
  };

  return (
    <LinearGradient
      colors={["#f0f9ff", "#e0f2fe", "#bae6fd"]}
      style={styles.gradientBackground}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              {/* ENCABEZADO */}
              <View style={styles.header}>
                <View style={styles.iconCircle}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={36}
                    color="#0284c7"
                  />
                </View>
                <Text style={styles.title}>Actualiza tu contraseña</Text>
                <Text style={styles.subtitle}>
                  Por razones de seguridad institucional, es obligatorio cambiar
                  la contraseña predeterminada por una clave personal antes de
                  ingresar al sistema.
                </Text>
              </View>

              {/* NUEVA CONTRASEÑA */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nueva Contraseña</Text>
                <View
                  style={[
                    styles.inputContainer,
                    password.length > 0 &&
                      (strength === 100
                        ? styles.inputSuccess
                        : styles.inputWarning),
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    placeholder="Escribe tu nueva clave"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword1}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                    editable={!loading}
                  />
                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setShowPassword1(!showPassword1)}
                  >
                    <Ionicons
                      name={showPassword1 ? "eye-off-outline" : "eye-outline"}
                      size={22}
                      color="#0369a1"
                    />
                  </TouchableOpacity>
                </View>

                {/* Barra de progreso de seguridad */}
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${strength}%`,
                        backgroundColor: getBarColor(),
                      },
                    ]}
                  />
                </View>

                {/* Lista dinámica de requisitos */}
                <View style={styles.requisitosContainer}>
                  <Text style={styles.requisitosTitulo}>
                    Tu contraseña debe contener al menos:
                  </Text>

                  <View style={styles.checkItem}>
                    <Ionicons
                      name={hasLength ? "checkmark-circle" : "ellipse-outline"}
                      size={16}
                      color={hasLength ? "#0284c7" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.checkText,
                        hasLength && styles.checkTextSuccess,
                      ]}
                    >
                      8 caracteres
                    </Text>
                  </View>

                  <View style={styles.checkItem}>
                    <Ionicons
                      name={hasUpper ? "checkmark-circle" : "ellipse-outline"}
                      size={16}
                      color={hasUpper ? "#0284c7" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.checkText,
                        hasUpper && styles.checkTextSuccess,
                      ]}
                    >
                      Una letra mayúscula
                    </Text>
                  </View>

                  <View style={styles.checkItem}>
                    <Ionicons
                      name={hasNumber ? "checkmark-circle" : "ellipse-outline"}
                      size={16}
                      color={hasNumber ? "#0284c7" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.checkText,
                        hasNumber && styles.checkTextSuccess,
                      ]}
                    >
                      Un número
                    </Text>
                  </View>

                  <View style={styles.checkItem}>
                    <Ionicons
                      name={hasSpecial ? "checkmark-circle" : "ellipse-outline"}
                      size={16}
                      color={hasSpecial ? "#0284c7" : "#94a3b8"}
                    />
                    <Text
                      style={[
                        styles.checkText,
                        hasSpecial && styles.checkTextSuccess,
                      ]}
                    >
                      Un carácter especial (!@#$%...)
                    </Text>
                  </View>
                </View>
              </View>

              {/* CONFIRMAR CONTRASEÑA */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Confirmar Contraseña</Text>
                <View
                  style={[
                    styles.inputContainer,
                    passwordConfirmation.length > 0 &&
                      (isConfirmationMatching
                        ? styles.inputSuccess
                        : styles.inputWarning),
                  ]}
                >
                  <TextInput
                    style={styles.input}
                    placeholder="Repite la contraseña"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword2}
                    value={passwordConfirmation}
                    onChangeText={setPasswordConfirmation}
                    autoCapitalize="none"
                    editable={!loading}
                  />
                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setShowPassword2(!showPassword2)}
                  >
                    <Ionicons
                      name={showPassword2 ? "eye-off-outline" : "eye-outline"}
                      size={22}
                      color="#0369a1"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* BOTÓN ACTUALIZAR */}
              <TouchableOpacity
                style={[
                  styles.btnSubmit,
                  (!isFormValid || loading) && styles.btnDisabled,
                ]}
                onPress={handleCambiarClave}
                disabled={!isFormValid || loading}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.btnSubmitText}>Actualizar y Entrar</Text>
                )}
              </TouchableOpacity>

              {/* BOTÓN CANCELAR Y SALIR MEJORADO */}
              <TouchableOpacity
                style={styles.btnCancel}
                onPress={handleCancelarYSalir}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back-outline" size={18} color="#0369a1" />
                <Text style={styles.btnCancelText}>
                  Cancelar y Volver al Inicio
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#0284c7",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    borderWidth: 1.5,
    borderColor: "#e0f2fe",
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#e0f2fe",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "#bae6fd",
  },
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
    marginTop: 8,
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 12,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0f172a",
  },
  inputSuccess: {
    borderColor: "#0284c7",
    backgroundColor: "#f0f9ff",
  },
  inputWarning: {
    borderColor: "#f87171",
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  progressBarTrack: {
    width: "100%",
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 999,
    marginTop: 8,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 999,
  },
  requisitosContainer: {
    backgroundColor: "#f0f9ff",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e0f2fe",
    marginTop: 12,
  },
  requisitosTitulo: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0369a1",
    marginBottom: 8,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  checkText: {
    fontSize: 12,
    color: "#64748b",
    marginLeft: 6,
  },
  checkTextSuccess: {
    color: "#0284c7",
    fontWeight: "700",
  },
  btnSubmit: {
    backgroundColor: "#0284c7",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#0284c7",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnSubmitText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  btnCancel: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(224, 242, 254, 0.6)",
    borderWidth: 1,
    borderColor: "#bae6fd",
    gap: 6,
  },
  btnCancelText: {
    color: "#0369a1",
    fontSize: 14,
    fontWeight: "600",
  },
});
