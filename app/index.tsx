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
} from "react-native";
import { useRouter } from "expo-router";
import { API_ENDPOINTS } from "../constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const [cedula, setCedula] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    if (!cedula || !password) {
      Alert.alert("Error", "Por favor, ingresa tu cédula y contraseña.");
      return;
    }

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
        await AsyncStorage.setItem("persona_id", data.persona.id.toString());
        await AsyncStorage.setItem("nombre", data.persona.nombre);
        await AsyncStorage.setItem("apellido", data.persona.apellido);

        router.replace({
          pathname: "/panel/dashboard",
          params: {
            persona_id: data.persona.id,
            nombre: data.persona.nombre,
            apellido: data.persona.apellido,
            rol: data.user.rol,
          },
        });

        console.log("Este es tu Token VIP:", data.token);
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
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* KeyboardAvoidingView empuja la pantalla hacia arriba cuando se abre el teclado */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        {/* PARTE SUPERIOR: Título y Bienvenida */}
        <View style={styles.header}>
          <Text style={styles.title}>IMDEBRUZ</Text>
          <Text style={styles.subtitle}>
            Portal exclusivo para Atletas y Entrenadores
          </Text>
        </View>

        {/* PARTE CENTRAL: Formulario */}
        <View style={styles.formContainer}>
          <Text style={styles.label}>Cédula de Identidad</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 12345678"
            keyboardType="numeric"
            value={cedula}
            onChangeText={setCedula}
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Escribe tu contraseña"
            secureTextEntry={true}
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Ingresar al Sistema</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2563eb",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#fff",
    letterSpacing: 2,
  },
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
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
  },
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
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
