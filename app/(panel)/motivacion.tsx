import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import * as Speech from "expo-speech";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import FraseAtleta from "@/components/FraseAtleta";
import { MotivacionService } from "@/services/motivacion.service";
import { useAlert } from "@/context/AlertContext";

export default function MotivacionScreen() {
  const notify = useAlert();

  const [nivel, setNivel] = useState<number | null>(null);
  const [comentario, setComentario] = useState("");
  const [lanzarConfeti, setLanzarConfeti] = useState(false);
  const [colorBoton, setColorBoton] = useState("#0284c7");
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

  const paletaPorAnimo: Record<number, { boton: string }> = {
    1: { boton: "#dc2626" },
    2: { boton: "#ea580c" },
    3: { boton: "#0284c7" },
    4: { boton: "#059669" },
    5: { boton: "#047857" },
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
      notify.warning("Atención", "Por favor, selecciona cómo te sientes hoy.");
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

      notify.success(
        "¡Enviado!",
        "Tu reporte de ánimo ha sido guardado exitosamente.",
      );
      setNivel(null);
      setComentario("");
      setProgreso("0%");
      setColorBoton("#0284c7");
      Speech.stop();
    } catch (error: any) {
      const mensaje =
        error.response?.data?.message ||
        "No se pudo guardar el reporte en el servidor.";
      notify.error("Error", mensaje);
    }
  };

  return (
    <View style={styles.container}>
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
                  activeOpacity={0.8}
                >
                  <Text style={styles.textoBtnCofre}>¡Tocar!</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.tituloCofre}>¡ÉPICO!</Text>
                <Text style={styles.emojiCofre}>🏆</Text>
                <Text style={styles.subtituloCofre}>¡Eres imparable hoy!</Text>
                <TouchableOpacity
                  style={[styles.btnAbrirCofre, { backgroundColor: "#0284c7" }]}
                  onPress={() => setShowCofre(false)}
                  activeOpacity={0.8}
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

      <FraseAtleta />

      {/* TERMÓMETRO DE ENERGÍA */}
      <View style={styles.termometroContenedor}>
        <View style={styles.termometroHeader}>
          <Text style={styles.textoTermometroLabel}>Nivel de Energía:</Text>
          <Text style={styles.textoTermometroValor}>{progreso}</Text>
        </View>
        <View style={styles.barraVacia}>
          <View
            style={[
              styles.barraLlena,
              {
                width: progreso as any,
                backgroundColor: nivel === 5 ? "#eab308" : "#0284c7",
              },
            ]}
          />
        </View>
      </View>

      {/* TARJETA PRINCIPAL */}
      <View style={styles.card}>
        <View style={styles.headerCard}>
          <Text style={styles.titulo}>¡Hola, Atleta! 👋</Text>
          <TouchableOpacity
            onPress={() => setIsMuted(!isMuted)}
            style={styles.botonMute}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isMuted ? "volume-mute" : "volume-high"}
              size={22}
              color={isMuted ? "#ef4444" : "#0284c7"}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitulo}>
          ¿Cómo te sientes para entrenar hoy?
        </Text>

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
              activeOpacity={0.7}
            >
              <Text style={styles.emojiText}>{item.icon}</Text>
              <Text
                style={[
                  styles.label,
                  nivel === item.id && styles.labelSelected,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="¿Algún comentario o molestia física?"
          placeholderTextColor="#94a3b8"
          value={comentario}
          onChangeText={setComentario}
          multiline
        />

        <TouchableOpacity
          style={[styles.botonEnviar, { backgroundColor: colorBoton }]}
          onPress={enviarDatos}
          activeOpacity={0.8}
        >
          <Text style={styles.textoBoton}>Enviar Registro</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "transparent",
    alignItems: "center",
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
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCofre: {
    backgroundColor: "#ffffff",
    width: "85%",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fbbf24",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  tituloCofre: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#d97706",
    marginBottom: 6,
  },
  emojiCofre: { fontSize: 75, marginVertical: 12 },
  subtituloCofre: {
    fontSize: 15,
    textAlign: "center",
    color: "#475569",
    marginBottom: 20,
    fontWeight: "600",
  },
  btnAbrirCofre: {
    backgroundColor: "#fbbf24",
    paddingVertical: 12,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  textoBtnCofre: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#78350f",
  },
  termometroContenedor: {
    width: "100%",
    marginVertical: 12,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  termometroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  textoTermometroLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
  },
  textoTermometroValor: {
    color: "#0284c7",
    fontSize: 12,
    fontWeight: "bold",
  },
  barraVacia: {
    height: 8,
    backgroundColor: "#f1f5f9",
    borderRadius: 4,
    overflow: "hidden",
  },
  barraLlena: {
    height: "100%",
    borderRadius: 4,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    width: "100%",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  headerCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  titulo: { fontSize: 20, fontWeight: "bold", color: "#0f172a" },
  botonMute: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  subtitulo: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
    marginBottom: 16,
  },
  emojiContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  emojiButtonCard: {
    alignItems: "center",
    width: "18%",
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  inactiveEmojiCard: {
    backgroundColor: "#f8fafc",
    borderColor: "#e2e8f0",
  },
  selectedEmojiCard: {
    backgroundColor: "#eff6ff",
    borderColor: "#0284c7",
  },
  emojiText: { fontSize: 26 },
  label: {
    fontSize: 9,
    marginTop: 4,
    fontWeight: "600",
    color: "#64748b",
  },
  labelSelected: {
    color: "#0284c7",
    fontWeight: "bold",
  },
  input: {
    minHeight: 65,
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 16,
    color: "#0f172a",
    fontSize: 13,
    textAlignVertical: "top",
  },
  botonEnviar: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  textoBoton: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
  },
});
