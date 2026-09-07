import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { ChatbotApiService, MensajeChat } from "@/services/chatbot.service";

const SUGERENCIAS = [
  "¿Qué puedo cenar hoy?",
  "Recomiéndame un snack saludable",
  "¿Cómo voy con mis calorías?",
  "Ideas para el desayuno",
];

export default function ChatbotScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const notify = useAlert();
  const flatListRef = useRef<FlatList>(null);

  const [inputTexto, setInputTexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const [mensajes, setMensajes] = useState<MensajeChat[]>([
    {
      id: "bienvenida",
      rol: "asistente",
      texto:
        "¡Hola! Soy **OlympusBot**, tu asesor nutricional en IMDEBRUZ. Conozco tu plan activo y tu balance calórico de hoy. ¿En qué comida o receta te puedo orientar?",
      fecha: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);

  // Listener para ajustar el margen inferior y evitar que la barra de tabs tape el input
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setKeyboardVisible(false),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [mensajes, cargando]);

  const enviarMensaje = async (textoAEnviar?: string) => {
    const prompt = (textoAEnviar || inputTexto).trim();
    if (!prompt || cargando) return;

    const nuevoMensajeUsuario: MensajeChat = {
      id: String(Date.now()),
      rol: "usuario",
      texto: prompt,
      fecha: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const historialPayload = mensajes.map((m) => ({
      rol: m.rol,
      texto: m.texto,
    }));

    setMensajes((prev) => [...prev, nuevoMensajeUsuario]);
    setInputTexto("");
    setCargando(true);

    try {
      const respuestaIA = await ChatbotApiService.enviarMensaje(
        prompt,
        historialPayload,
      );

      const nuevoMensajeBot: MensajeChat = {
        id: String(Date.now() + 1),
        rol: "asistente",
        texto: respuestaIA,
        fecha: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMensajes((prev) => [...prev, nuevoMensajeBot]);
    } catch (error: any) {
      notify.error(
        "Error",
        error.response?.data?.message || "No se pudo conectar con OlympusBot.",
      );
    } finally {
      setCargando(false);
    }
  };

  const formatearTexto = (texto: string) => {
    const partes = texto.split(/(\*\*.*?\*\*)/g);
    return partes.map((parte, i) => {
      if (parte.startsWith("**") && parte.endsWith("**")) {
        return (
          <Text key={i} style={styles.textoBold}>
            {parte.slice(2, -2)}
          </Text>
        );
      }
      return <Text key={i}>{parte}</Text>;
    });
  };

  const bottomInset = Math.max(insets.bottom, 8);
  const tabHeight = (Platform.OS === "ios" ? 60 : 54) + bottomInset;
  const paddingBottomCalculado = keyboardVisible ? 10 : tabHeight + 10;

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      <KeyboardAvoidingView
        style={styles.flexArea}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 115 : 0}
      >
        <View style={styles.innerContent}>
          {/* TARJETA SUPERIOR: ESTADO DEL ASISTENTE */}
          <View
            style={[
              styles.headerCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerInfo}>
              <View
                style={[
                  styles.avatarBot,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                <Ionicons name="sparkles" size={18} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.botName, { color: colors.text }]}>
                  OlympusBot
                </Text>
                <View style={styles.statusRow}>
                  <View style={styles.onlineDot} />
                  <Text style={[styles.botStatus, { color: colors.subtext }]}>
                    Asesor Nutricional • IMDEBRUZ
                  </Text>
                </View>
              </View>
            </View>

            {mensajes.length > 1 && (
              <TouchableOpacity
                style={[styles.clearBtn, { backgroundColor: colors.inputBg }]}
                onPress={() => setMensajes([mensajes[0]])}
                activeOpacity={0.7}
              >
                <Ionicons name="refresh" size={16} color={colors.subtext} />
              </TouchableOpacity>
            )}
          </View>

          {/* LISTA DE MENSAJES */}
          <FlatList
            ref={flatListRef}
            data={mensajes}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.chatList}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const esUsuario = item.rol === "usuario";
              return (
                <View
                  style={[
                    styles.burbujaContainer,
                    esUsuario
                      ? styles.burbujaContUsuario
                      : styles.burbujaContBot,
                  ]}
                >
                  {!esUsuario && (
                    <View
                      style={[
                        styles.miniAvatarBot,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="sparkles"
                        size={12}
                        color={colors.primary}
                      />
                    </View>
                  )}

                  <View
                    style={[
                      styles.burbuja,
                      esUsuario
                        ? [
                            styles.burbujaUsuario,
                            { backgroundColor: colors.primary },
                          ]
                        : [
                            styles.burbujaBot,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.border,
                            },
                          ],
                    ]}
                  >
                    <Text
                      style={[
                        styles.textoMensaje,
                        { color: esUsuario ? "#ffffff" : colors.text },
                      ]}
                    >
                      {formatearTexto(item.texto)}
                    </Text>
                    <Text
                      style={[
                        styles.horaMensaje,
                        {
                          color: esUsuario
                            ? "rgba(255,255,255,0.75)"
                            : colors.subtext,
                        },
                      ]}
                    >
                      {item.fecha}
                    </Text>
                  </View>
                </View>
              );
            }}
            ListFooterComponent={
              cargando ? (
                <View style={styles.loaderRow}>
                  <View
                    style={[
                      styles.loaderBurbuja,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text
                      style={[styles.loaderTexto, { color: colors.subtext }]}
                    >
                      OlympusBot está consultando tu plan...
                    </Text>
                  </View>
                </View>
              ) : null
            }
          />

          {/* SUGERENCIAS RÁPIDAS */}
          {mensajes.length <= 2 && (
            <View style={styles.sugerenciasContainer}>
              <FlatList
                horizontal
                data={SUGERENCIAS}
                keyExtractor={(item) => item}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sugerenciasScroll}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.chip,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => enviarMensaje(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="bulb-outline"
                      size={13}
                      color={colors.primary}
                    />
                    <Text style={[styles.chipTexto, { color: colors.text }]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* BARRA DE ENTRADA */}
          <View
            style={[
              styles.inputBar,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                marginBottom: paddingBottomCalculado,
              },
            ]}
          >
            <TextInput
              style={[
                styles.inputField,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Pregúntale a OlympusBot..."
              placeholderTextColor={colors.subtext}
              value={inputTexto}
              onChangeText={setInputTexto}
              multiline
              maxLength={600}
            />

            <TouchableOpacity
              style={[
                styles.sendBtn,
                {
                  backgroundColor: inputTexto.trim()
                    ? colors.primary
                    : colors.inputBg,
                },
              ]}
              disabled={!inputTexto.trim() || cargando}
              onPress={() => enviarMensaje()}
              activeOpacity={0.8}
            >
              <Ionicons
                name="arrow-up"
                size={20}
                color={inputTexto.trim() ? "#ffffff" : colors.subtext}
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  flexArea: {
    flex: 1,
  },
  innerContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  headerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatarBot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  botName: {
    fontSize: 14,
    fontWeight: "bold",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 1,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#16a34a",
  },
  botStatus: {
    fontSize: 10.5,
  },
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  chatList: {
    paddingBottom: 12,
    gap: 10,
  },
  burbujaContainer: {
    flexDirection: "row",
    gap: 8,
    maxWidth: "86%",
  },
  burbujaContUsuario: {
    alignSelf: "flex-end",
  },
  burbujaContBot: {
    alignSelf: "flex-start",
  },
  miniAvatarBot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
  },
  burbuja: {
    padding: 12,
    borderRadius: 16,
  },
  burbujaUsuario: {
    borderBottomRightRadius: 4,
  },
  burbujaBot: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  textoMensaje: {
    fontSize: 13,
    lineHeight: 19,
  },
  textoBold: {
    fontWeight: "bold",
  },
  horaMensaje: {
    fontSize: 9.5,
    alignSelf: "flex-end",
    marginTop: 4,
  },
  loaderRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  loaderBurbuja: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  loaderTexto: {
    fontSize: 11.5,
    fontStyle: "italic",
  },
  sugerenciasContainer: {
    marginBottom: 8,
  },
  sugerenciasScroll: {
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 5,
  },
  chipTexto: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
  },
  inputField: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13,
    maxHeight: 90,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
});
