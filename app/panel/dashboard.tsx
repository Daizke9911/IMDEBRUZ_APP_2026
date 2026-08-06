import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function DashboardScreen() {
  const router = useRouter();
  const { nombre, apellido, rol } = useLocalSearchParams();

  const cerrarSesion = () => {
    router.replace("/");
  };

  // NOTA: Quitamos el SafeAreaView y el header azul porque el Drawer ya nos da uno por defecto arriba.
  return (
    <View style={styles.container}>
      {/* Saludo Breve */}
      <View style={styles.welcomeSection}>
        <Text style={styles.greeting}>
          Hola, {nombre || "Usuario"} {apellido || "Unico"}
        </Text>
        <Text style={styles.roleBadge}>
          {rol ? rol.toUpperCase() : "Usuario"}
        </Text>
      </View>

      {/* Contenido Principal */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Próximo Entrenamiento</Text>
        <View style={styles.card}>
          <Text style={styles.cardText}>
            No hay entrenamientos programados para hoy.
          </Text>
        </View>

        {/* Botón de Salir (Normalmente esto va en el menú lateral, pero lo dejamos aquí por ahora) */}
        <TouchableOpacity onPress={cerrarSesion} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  welcomeSection: {
    padding: 20,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderColor: "#e2e8f0",
  },
  greeting: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0f172a",
  },
  roleBadge: {
    color: "#0284c7",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 2,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardText: {
    fontSize: 14,
    color: "#64748b",
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  logoutText: {
    color: "white",
    fontWeight: "bold",
  },
});
