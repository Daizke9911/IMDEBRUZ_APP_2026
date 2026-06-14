import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator, // Agregado para el spinner de carga
} from "react-native";
import { useRouter } from "expo-router";
import { API_ENDPOINTS } from "../constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const [cedula, setCedula] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Estado de carga
  const router = useRouter();

  const handleLogin = async () => {
    if (!cedula || !password) {
      Alert.alert("Error", "Por favor, ingresa tu cédula y contraseña.");
      return;
    }

    setIsLoading(true); // Bloqueamos el botón y mostramos el spinner

    try {
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cedula: cedula,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        await AsyncStorage.setItem("userToken", data.token);

        // Redirección exitosa
        router.replace({
          pathname: "/panel/dashboard",
          params: {
            nombre: data.user.nombre,
            rol: data.user.rol,
          },
        });
      } else {
        Alert.alert(
          "Acceso Denegado",
          data.message || "Error al iniciar sesión.",
        );
      }
    } catch (error) {
      console.error(error);
      Alert.alert(
        "Error de Red",
        "No pudimos conectarnos con el servidor de IMDEBRUZ. Verifica tu conexión.",
      );
    } finally {
      setIsLoading(false); // Liberamos el botón sin importar si hubo éxito o error
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.title}>IMDEBRUZ</Text>
          <Text style={styles.subtitle}>
            Portal exclusivo para Atletas y Entrenadores
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Cédula de Identidad</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 12345678"
            keyboardType="numeric"
            value={cedula}
            onChangeText={setCedula}
            editable={!isLoading} // Evita que editen mientras carga
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Escribe tu contraseña"
            secureTextEntry={true}
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            editable={!isLoading} // Evita que editen mientras carga
          />

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading} // Deshabilita el botón si está cargando
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Ingresar al Sistema</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ... (tus estilos anteriores se mantienen igual)
  container: { flex: 1, backgroundColor: "#2563eb" },
  content: { flex: 1, justifyContent: "center", padding: 24 },
  header: { alignItems: "center", marginBottom: 40 },
  title: { fontSize: 42, fontWeight: "bold", color: "#fff", letterSpacing: 2 },
  subtitle: {
    fontSize: 14,
    color: "#e5e7eb",
    marginTop: 8,
    textAlign: "center",
  },
  formContainer: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  label: { fontSize: 14, fontWeight: "600", color: "#334155", marginBottom: 8 },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 20,
    color: "#0f172a",
  },
  button: {
    backgroundColor: "#0284c7",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "bold" },
  // Estilo extra para cuando el botón está deshabilitado
  buttonDisabled: {
    backgroundColor: "#94a3b8",
  },
});
