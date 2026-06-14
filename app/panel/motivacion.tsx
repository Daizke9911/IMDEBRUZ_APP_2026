import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  Platform,
  Modal,
} from "react-native";
import { API_ENDPOINTS } from "../../constants/api";
import FraseAtleta from "../../components/FraseAtleta";
import ConfettiCannon from "react-native-confetti-cannon";
import * as Speech from "expo-speech";
import AsyncStorage from "@react-native-async-storage/async-storage";
import uuid from "react-native-uuid";

export default function App() {
  const [nivel, setNivel] = useState(null);
  const [comentario, setComentario] = useState("");
  const [lanzarConfeti, setLanzarConfeti] = useState(false);
  const [colorFondo, setColorFondo] = useState("#1e3a8a");
  const [colorBoton, setColorBoton] = useState("#1e3a8a");
  const [progreso, setProgreso] = useState("0%");

  // Estados para el Cofre
  const [showCofre, setShowCofre] = useState(false);
  const [etapaCofre, setEtapaCofre] = useState(1);
  const [nombreAtleta, setNombreAtleta] = useState("Francis");

  // NUEVO: Llave de idempotencia y estado de carga para bloquear la UI
  const idempotencyKey = useRef(uuid.v4());
  const [isLoading, setIsLoading] = useState(false);

  const emojis = [
    { id: 1, icon: "😢", label: "Mal", porcentaje: "20%" },
    { id: 2, icon: "😕", label: "Regular", porcentaje: "40%" },
    { id: 3, icon: "😐", label: "Bien", porcentaje: "60%" },
    { id: 4, icon: "🙂", label: "Muy Bien", porcentaje: "85%" },
    { id: 5, icon: "🤩", label: "Excelente", porcentaje: "100%" },
  ];

  const paletaPorAnimo = {
    1: { fondo: "#fecaca", boton: "#dc2626" },
    2: { fondo: "#fed7aa", boton: "#ea580c" },
    3: { fondo: "#1e3a8a", boton: "#1e3a8a" },
    4: { fondo: "#a7f3d0", boton: "#059669" },
    5: { fondo: "#6ee7b7", boton: "#064e3b" },
  };

  const hablarMotivacion = (id) => {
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

  const seleccionarEstado = (item) => {
    if (isLoading) return; // Evita cambiar de estado si se está enviando el reporte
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

    if (isLoading) return;
    setIsLoading(true);

    const emojiSeleccionado = emojis.find((e) => e.id === nivel);

    try {
      const token = await AsyncStorage.getItem("userToken");
      const response = await fetch(API_ENDPOINTS.MOTIVACION, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Idempotency-Key": idempotencyKey.current, // Inyección de la cabecera única
        },
        body: JSON.stringify({
          nombre_atleta: nombreAtleta,
          nivel_id: nivel,
          nivel_label: emojiSeleccionado.label,
          comentario: comentario,
        }),
      });

      if (response.ok) {
        Alert.alert("¡Enviado!", "Tu reporte ha sido guardado.");

        // Renovamos la llave de idempotencia únicamente tras un registro exitoso
        idempotencyKey.current = uuid.v4();

        setNivel(null);
        setComentario("");
        setProgreso("0%");
        setColorFondo("#1e3a8a");
        setColorBoton("#1e3a8a");
        Speech.stop();
      } else {
        Alert.alert(
          "Error",
          "No se pudo registrar tu estado de ánimo en el servidor.",
        );
      }
    } catch (error) {
      // Si hay un error de red, la llave se mantiene intacta para el reintento manual
      Alert.alert(
        "Error de Conexión",
        "No pudimos conectarnos con el servidor de IMDEBRUZ. Intenta presionar Enviar nuevamente.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colorFondo }]}>
      {lanzarConfeti && (
        <View style={styles.confettiOverlay}>
          <ConfettiCannon
            count={200}
            origin={{ x: -10, y: 0 }}
            fadeOut={true}
          />
        </View>
      )}

      {/* MODAL DEL COFRE (ESTILO DUOLINGO) */}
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

      <FraseAtleta />

      <View style={styles.termometroContenedor}>
        <Text style={styles.textoTermometro}>Energía: {progreso}</Text>
        <View style={styles.barraVacia}>
          <View
            style={[
              styles.barraLlena,
              {
                width: progreso,
                backgroundColor: nivel === 5 ? "#FFD700" : "#4ade80",
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.titulo}>¡Hola, Atleta! 👋</Text>
        <Text style={styles.subtitulo}>¿Cómo te sientes hoy?</Text>

        <View style={styles.emojiContainer}>
          {emojis.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => seleccionarEstado(item)}
              disabled={isLoading}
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
          value={comentario}
          onChangeText={setComentario}
          multiline
          editable={!isLoading}
        />

        <TouchableOpacity
          style={[
            styles.botonEnviar,
            { backgroundColor: isLoading ? "#94a3b8" : colorBoton },
          ]}
          onPress={enviarDatos}
          disabled={isLoading}
        >
          <Text style={styles.textoBoton}>
            {isLoading ? "Enviando..." : "Enviar Motivación"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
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
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1e3a8a",
  },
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
  },
  botonEnviar: { paddingVertical: 16, borderRadius: 12 },
  textoBoton: {
    color: "#fff",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
});
