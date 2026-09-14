import React, { useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ConfettiCannon from "react-native-confetti-cannon";
import * as Speech from "expo-speech";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import FraseAtleta from "@/components/FraseAtleta";
import EstadisticasMotivacionView from "@/components/atleta/motivacion/EstadisticasMotivacionView";
import { MotivacionService } from "@/services/motivacion.service";

export default function MotivacionScreen() {
  const [subPestana, setSubPestana] = useState<"registro" | "estadisticas">(
    "registro",
  );

  const [nivel, setNivel] = useState<number | null>(null);
  const [comentario, setComentario] = useState("");
  const [lanzarConfeti, setLanzarConfeti] = useState(false);
  const [colorFondo, setColorFondo] = useState("#1e3a8a");
  const [colorBoton, setColorBoton] = useState("#1e3a8a");
  const [progreso, setProgreso] = useState("0%");

  // Estados para el Cofre
  const [showCofre, setShowCofre] = useState(false);
  const [etapaCofre, setEtapaCofre] = useState(1);
  const [nombreAtleta, setNombreAtleta] = useState("Atleta");

  // Estado para el Silenciador
  const [isMuted, setIsMuted] = useState(false);

  const emojis = [
    { id: 1, icon: "😢", label: "Mal", porcentaje: "20%" },
    { id: 2, icon: "😕", label: "Regular", porcentaje: "40%" },
    { id: 3, icon: "😐", label: "Bien", porcentaje: "60%" },
    { id: 4, icon: "🙂", label: "Muy Bien", porcentaje: "85%" },
    { id: 5, icon: "🤩", label: "Excelente", porcentaje: "100%" },
  ];

  const paletaPorAnimo: Record<number, { fondo: string; boton: string }> = {
    1: { fondo: "#fecaca", boton: "#dc2626" },
    2: { fondo: "#fed7aa", boton: "#ea580c" },
    3: { fondo: "#1e3a8a", boton: "#1e3a8a" },
    4: { fondo: "#a7f3d0", boton: "#059669" },
    5: { fondo: "#6ee7b7", boton: "#064e3b" },
  };

  const hablarMotivacion = (id: number) => {
    if (isMuted) {
      Speech.stop();
      return;
    }

    let mensaje = "";
    switch (id) {
      case 5:
        mensaje = `¡Felicidades ${nombreAtleta}! Tienes una energía increíble hoy. ¡A romperla!`;
        break;
      case 4:
        mensaje = `¡Muy bien ${nombreAtleta}! Estás en un gran momento.`;
        break;
      case 3:
        mensaje = `¡Excelente! Vamos a mantener ese buen ritmo constante.`;
        break;
      case 2:
        mensaje = `No te preocupes ${nombreAtleta}. El entrenamiento te ayudará.`;
        break;
      case 1:
        mensaje = `Ánimo ${nombreAtleta}. Mañana será un día mejor.`;
        break;
      default:
        mensaje = "¡Vamos Atleta!";
    }
    Speech.speak(mensaje, { language: "es-ES", pitch: 1.1, rate: 0.95 });
  };

  const seleccionarEstado = (item: {
    id: number;
    icon: string;
    label: string;
    porcentaje: string;
  }) => {
    setNivel(item.id);
    const paleta = paletaPorAnimo[item.id] || paletaPorAnimo[3];
    setColorFondo(paleta.fondo);
    setColorBoton(paleta.boton);
    setProgreso(item.porcentaje);

    hablarMotivacion(item.id);

    if (item.id === 5) {
      setEtapaCofre(1);
      setShowCofre(true);
    }

    if (item.id === 5 || item.id === 4) {
      setLanzarConfeti(true);
      setTimeout(() => setLanzarConfeti(false), 4000);
    }
  };

  const enviarDatos = async () => {
    if (!nivel) {
      Alert.alert("Atención", "Por favor, selecciona cómo te sientes hoy.");
      return;
    }

    const emojiSeleccionado = emojis.find((e) => e.id === nivel);

    try {
      const personaId = await AsyncStorage.getItem("persona_id");

      await MotivacionService.enviarMotivacion({
        persona_id: personaId ? parseInt(personaId, 10) : undefined,
        nivel_animo: nivel,
        nivel_id: nivel,
        nivel_label: emojiSeleccionado?.label,
        comentario: comentario,
      });

      Alert.alert("¡Enviado!", "Tu reporte ha sido guardado.");
      setNivel(null);
      setComentario("");
      setProgreso("0%");
      setColorFondo("#1e3a8a");
      setColorBoton("#1e3a8a");
      Speech.stop();
      setSubPestana("estadisticas");
    } catch (error: any) {
      console.error(error);
      const mensaje =
        error.response?.data?.message ||
        "No se pudo guardar el reporte en el servidor.";
      Alert.alert("Error", mensaje);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: subPestana === "registro" ? colorFondo : "#f8fafc" },
      ]}
    >
      {lanzarConfeti && (
        <View style={styles.confettiOverlay}>
          <ConfettiCannon
            count={200}
            origin={{ x: -10, y: 0 }}
            fadeOut={true}
          />
        </View>
      )}

      {/* MODAL DEL COFRE */}
      <Modal visible={showCofre} transparent={true} animationType="slide">
        <View style={styles.overlayCofre}>
          <View style={styles.modalCofre}>
            {etapaCofre === 1 ? (
              <>
                <Text style={styles.tituloCofre}>¡Felicidades!</Text>
                <Text style={styles.emojiCofre}>🎁</Text>
                <Text style={styles.subtituloCofre}>
                  ¡Pulsa para abrir tu regalo!
                </Text>
                <TouchableOpacity
                  style={styles.btnAbrirCofre}
                  onPress={() => setEtapaCofre(2)}
                >
                  <Text style={styles.textoBtnCofre}>Toca! Toca!</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.tituloCofre}>¡ÉPICO!</Text>
                <Text style={styles.emojiCofre}>🏆</Text>
                <Text style={styles.subtituloCofre}>¡Eres imparable hoy!</Text>
                <TouchableOpacity
                  style={[styles.btnAbrirCofre, { backgroundColor: "#4f46e5" }]}
                  onPress={() => setShowCofre(false)}
                >
                  <Text style={[styles.textoBtnCofre, { color: "#fff" }]}>
                    ¡A ENTRENAR!
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* SELECTOR ENTRE REGISTRAR HOY Y ESTADÍSTICAS */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            subPestana === "registro" && styles.toggleBtnActive,
          ]}
          onPress={() => setSubPestana("registro")}
          activeOpacity={0.8}
        >
          <Ionicons
            name="sparkles"
            size={16}
            color={subPestana === "registro" ? "#ffffff" : "#64748b"}
          />
          <Text
            style={[
              styles.toggleText,
              subPestana === "registro" && styles.toggleTextActive,
            ]}
          >
            Registrar Hoy
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.toggleBtn,
            subPestana === "estadisticas" && styles.toggleBtnActive,
          ]}
          onPress={() => setSubPestana("estadisticas")}
          activeOpacity={0.8}
        >
          <Ionicons
            name="stats-chart"
            size={16}
            color={subPestana === "estadisticas" ? "#ffffff" : "#64748b"}
          />
          <Text
            style={[
              styles.toggleText,
              subPestana === "estadisticas" && styles.toggleTextActive,
            ]}
          >
            Estadísticas
          </Text>
        </TouchableOpacity>
      </View>

      {subPestana === "registro" ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <FraseAtleta />

          <View style={styles.termometroContenedor}>
            <Text style={styles.textoTermometro}>Energía: {progreso}</Text>
            <View style={styles.barraVacia}>
              <View
                style={[
                  styles.barraLlena,
                  {
                    width: progreso as any,
                    backgroundColor: nivel === 5 ? "#FFD700" : "#4ade80",
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.headerCard}>
              <Text style={styles.titulo}>¡Hola, Atleta! 👋</Text>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  onPress={() => setSubPestana("estadisticas")}
                  style={styles.botonEstadisticas}
                >
                  <Ionicons name="stats-chart" size={24} color="#1e3a8a" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setIsMuted(!isMuted)}
                  style={styles.botonMute}
                >
                  <Ionicons
                    name={isMuted ? "volume-mute" : "volume-high"}
                    size={26}
                    color={isMuted ? "#ef4444" : "#1e3a8a"}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.subtitulo}>¿Cómo te sientes hoy?</Text>

            <View style={styles.emojiContainer}>
              {emojis.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => seleccionarEstado(item)}
                  style={[
                    styles.emojiButtonCard,
                    nivel === item.id
                      ? styles.selectedEmojiCard
                      : styles.inactiveEmojiCard,
                  ]}
                >
                  <Text style={styles.emojiText}>{item.icon}</Text>
                  <Text style={styles.label}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="¿Algún comentario?"
              placeholderTextColor="#94a3b8"
              value={comentario}
              onChangeText={setComentario}
              multiline
            />

            <TouchableOpacity
              style={[styles.botonEnviar, { backgroundColor: colorBoton }]}
              onPress={enviarDatos}
            >
              <Text style={styles.textoBoton}>Enviar Motivación</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContentStats}
          showsVerticalScrollIndicator={false}
        >
          <EstadisticasMotivacionView />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    width: "100%",
  },
  toggleBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  toggleBtnActive: {
    backgroundColor: "#1e3a8a",
    shadowColor: "#1e3a8a",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
  },
  toggleTextActive: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 90,
  },
  scrollContentStats: {
    paddingBottom: 90,
  },
  confettiOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  overlayCofre: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCofre: {
    backgroundColor: "#fff",
    width: "85%",
    borderRadius: 30,
    padding: 30,
    alignItems: "center",
    borderWidth: 5,
    borderColor: "#fbbf24",
  },
  tituloCofre: {
    fontSize: 28,
    fontWeight: "900",
    color: "#fbbf24",
    marginBottom: 10,
  },
  emojiCofre: { fontSize: 90, marginVertical: 15 },
  subtituloCofre: {
    fontSize: 18,
    textAlign: "center",
    color: "#4b5563",
    marginBottom: 20,
    fontWeight: "bold",
  },
  btnAbrirCofre: {
    backgroundColor: "#fbbf24",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 20,
    width: "100%",
  },
  textoBtnCofre: {
    textAlign: "center",
    fontWeight: "900",
    fontSize: 18,
    color: "#1f2937",
  },
  termometroContenedor: { width: "100%", marginBottom: 20 },
  textoTermometro: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  barraVacia: {
    height: 12,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 10,
  },
  barraLlena: { height: "100%", borderRadius: 10 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    width: "100%",
  },
  headerCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingRight: 5,
  },
  titulo: { fontSize: 26, fontWeight: "bold", color: "#1e3a8a" },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  botonEstadisticas: { padding: 4, marginRight: 10 },
  botonMute: { padding: 4 },
  subtitulo: {
    fontSize: 16,
    textAlign: "center",
    color: "#666",
    marginVertical: 15,
  },
  emojiContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  emojiButtonCard: {
    alignItems: "center",
    width: "18%",
    paddingVertical: 10,
    borderRadius: 15,
  },
  inactiveEmojiCard: { backgroundColor: "#f3f4f6" },
  selectedEmojiCard: {
    backgroundColor: "#FFD70030",
    borderWidth: 2,
    borderColor: "#FFD700",
  },
  emojiText: { fontSize: 30 },
  label: { fontSize: 9, marginTop: 5, fontWeight: "bold" },
  input: {
    height: 70,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    color: "#0f172a",
  },
  botonEnviar: { paddingVertical: 16, borderRadius: 12 },
  textoBoton: {
    color: "#fff",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
});
