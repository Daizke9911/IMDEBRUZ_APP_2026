import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BiometriaHelper } from "@/utils/biometria";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import {
  SeguridadApiService,
  EstadoPreguntasResponse,
} from "@/services/seguridad.service";
import SeguridadSkeleton from "./skeleton/SeguridadSkeleton";

export default function SeguridadVista() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [tabActiva, setTabActiva] = useState<"password" | "preguntas">(
    "password",
  );
  const [loading, setLoading] = useState(true);

  // Biometría
  const [biometriaActiva, setBiometriaActiva] = useState(false);
  const [hardwareDisponible, setHardwareDisponible] = useState(false);
  const [loadingBiometria, setLoadingBiometria] = useState(true);

  // Formulario Contraseña
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordConfirmacion, setPasswordConfirmacion] = useState("");
  const [verificandoActual, setVerificandoActual] = useState(false);
  const [actualVerificada, setActualVerificada] = useState(false);
  const [guardandoPassword, setGuardandoPassword] = useState(false);

  // Visibilidad contraseñas
  const [showPassActual, setShowPassActual] = useState(false);
  const [showPassNueva, setShowPassNueva] = useState(false);
  const [showPassConfirm, setShowPassConfirm] = useState(false);

  // Formulario Preguntas
  const [estadoPreguntas, setEstadoPreguntas] =
    useState<EstadoPreguntasResponse | null>(null);
  const [pregunta1, setPregunta1] = useState("");
  const [respuesta1, setRespuesta1] = useState("");
  const [pregunta2, setPregunta2] = useState("");
  const [respuesta2, setRespuesta2] = useState("");
  const [pregunta3, setPregunta3] = useState("");
  const [respuesta3, setRespuesta3] = useState("");

  // Modal Confirmación con contraseña para preguntas
  const [modalConfirmVisible, setModalConfirmVisible] = useState(false);
  const [passConfirmPreguntas, setPassConfirmPreguntas] = useState("");
  const [guardandoPreguntas, setGuardandoPreguntas] = useState(false);

  // Carga y verificación de biometría
  const verificarEstadoBiometria = async () => {
    try {
      const compatible = await BiometriaHelper.esCompatible();
      const token = await SecureStore.getItemAsync("biometric_token");
      setHardwareDisponible(compatible);
      setBiometriaActiva(compatible && Boolean(token));
    } catch {
      setHardwareDisponible(false);
      setBiometriaActiva(false);
    } finally {
      setLoadingBiometria(false);
    }
  };

  const toggleBiometria = async (valor: boolean) => {
    if (valor) {
      const tokenActual = await SecureStore.getItemAsync("userToken");
      if (!tokenActual) {
        notify.error("Error", "No se detectó un token de sesión válido.");
        return;
      }

      const confirmado = await BiometriaHelper.autenticar(
        "Confirma tu huella o rostro para habilitar el acceso biométrico",
      );

      if (confirmado) {
        await SecureStore.setItemAsync("biometric_token", tokenActual);
        await AsyncStorage.setItem("biometria_preguntada", "true");
        setBiometriaActiva(true);
        notify.success(
          "¡Acceso Biométrico Activo!",
          "Ahora puedes ingresar rápidamente con tu huella o rostro.",
        );
      }
    } else {
      await SecureStore.deleteItemAsync("biometric_token");
      setBiometriaActiva(false);
      notify.info(
        "Biometría Desactivada",
        "Se ha deshabilitado el acceso rápido en este dispositivo.",
      );
    }
  };

  // Carga inicial
  const cargarEstado = async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      await Promise.allSettled([
        verificarEstadoBiometria(),
        SeguridadApiService.obtenerPreguntas().then((res) => {
          setEstadoPreguntas(res);
          if (res.tiene_preguntas) {
            setPregunta1(res.pregunta_1 || "");
            setPregunta2(res.pregunta_2 || "");
            setPregunta3(res.pregunta_3 || "");
          }
        }),
      ]);
    } catch {
      notify.error(
        "Error",
        "No se pudo recuperar la configuración de seguridad.",
      );
    } finally {
      if (!silencioso) setLoading(false);
    }
  };

  useEffect(() => {
    cargarEstado();
  }, []);

  const recargarSilencioso = useCallback(async () => {
    await cargarEstado(true);
  }, []);

  const { refreshControl } = usePullToRefresh(recargarSilencioso);

  // Medidor de fortaleza de contraseña
  const strengthScore = useMemo(() => {
    let score = 0;
    if (!passwordNueva) return score;
    if (passwordNueva.length >= 8) score += 20;
    if (/[a-z]/.test(passwordNueva)) score += 20;
    if (/[A-Z]/.test(passwordNueva)) score += 20;
    if (/[0-9]/.test(passwordNueva)) score += 20;
    if (/[^A-Za-z0-9]/.test(passwordNueva)) score += 20;
    return score;
  }, [passwordNueva]);

  const strengthColor = useMemo(() => {
    if (strengthScore <= 40) return "#ef4444";
    if (strengthScore <= 80) return "#eab308";
    return "#22c55e";
  }, [strengthScore]);

  // Verificación de contraseña actual con debounce
  useEffect(() => {
    if (!passwordActual.trim()) {
      setActualVerificada(false);
      setVerificandoActual(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setVerificandoActual(true);
        const valida =
          await SeguridadApiService.verificarPasswordActual(passwordActual);
        setActualVerificada(valida);
        if (!valida) {
          notify.error(
            "Aviso",
            "La contraseña actual ingresada es incorrecta.",
          );
        }
      } catch {
        setActualVerificada(false);
      } finally {
        setVerificandoActual(false);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [passwordActual]);

  const handleCambiarPassword = async () => {
    if (!actualVerificada) {
      notify.warning(
        "Validación Requerida",
        "Verifica primero tu contraseña actual.",
      );
      return;
    }
    if (strengthScore < 100) {
      notify.warning(
        "Contraseña Débil",
        "Asegúrate de cumplir con los 4 requisitos mínimos de seguridad.",
      );
      return;
    }
    if (passwordNueva !== passwordConfirmacion) {
      notify.warning("Discrepancia", "Las nuevas contraseñas no coinciden.");
      return;
    }

    try {
      setGuardandoPassword(true);
      const res = await SeguridadApiService.cambiarPassword({
        password_actual: passwordActual,
        password_nueva: passwordNueva,
        password_nueva_confirmation: passwordConfirmacion,
      });

      notify.success(
        "¡Éxito!",
        res.message || "Contraseña cambiada exitosamente.",
      );
      setPasswordActual("");
      setPasswordNueva("");
      setPasswordConfirmacion("");
      setActualVerificada(false);
    } catch (error: any) {
      notify.error(
        "Error",
        error.response?.data?.message || "No se pudo actualizar la contraseña.",
      );
    } finally {
      setGuardandoPassword(false);
    }
  };

  const handleValidarPreguntas = () => {
    if (
      !pregunta1.trim() ||
      !respuesta1.trim() ||
      !pregunta2.trim() ||
      !respuesta2.trim() ||
      !pregunta3.trim() ||
      !respuesta3.trim()
    ) {
      notify.warning(
        "Campos Incompletos",
        "Debes redactar las 3 preguntas con sus respectivas respuestas.",
      );
      return;
    }

    if (
      pregunta1.trim().toLowerCase() === pregunta2.trim().toLowerCase() ||
      pregunta1.trim().toLowerCase() === pregunta3.trim().toLowerCase() ||
      pregunta2.trim().toLowerCase() === pregunta3.trim().toLowerCase()
    ) {
      notify.warning(
        "Preguntas Duplicadas",
        "No puedes repetir las mismas preguntas de seguridad.",
      );
      return;
    }

    setPassConfirmPreguntas("");
    setModalConfirmVisible(true);
  };

  const handleGuardarPreguntas = async () => {
    if (!passConfirmPreguntas.trim()) {
      notify.warning(
        "Contraseña Requerida",
        "Ingresa tu contraseña para confirmar.",
      );
      return;
    }

    try {
      setGuardandoPreguntas(true);
      const res = await SeguridadApiService.guardarPreguntas({
        pregunta_1: pregunta1,
        respuesta_1: respuesta1,
        pregunta_2: pregunta2,
        respuesta_2: respuesta2,
        pregunta_3: pregunta3,
        respuesta_3: respuesta3,
        password_actual: passConfirmPreguntas,
      });

      notify.success("¡Configuración Exitosa!", res.message);
      setModalConfirmVisible(false);
      setRespuesta1("");
      setRespuesta2("");
      setRespuesta3("");
      setPassConfirmPreguntas("");
      cargarEstado(true);
    } catch (error: any) {
      notify.error(
        "Error",
        error.response?.data?.message ||
          "No se pudieron registrar las preguntas.",
      );
    } finally {
      setGuardandoPreguntas(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {loading ? (
        <SeguridadSkeleton />
      ) : (
        <>
          {/* ACCESO BIOMÉTRICO (MIGRADO DESDE APARIENCIA) */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.optionRow}>
              <View style={styles.optionInfo}>
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="finger-print"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>
                    Acceso Biométrico
                  </Text>
                  <Text style={[styles.optionSub, { color: colors.subtext }]}>
                    {hardwareDisponible
                      ? "Iniciar sesión rápidamente con huella o rostro"
                      : "Sensor biométrico no disponible en este dispositivo"}
                  </Text>
                </View>
              </View>

              <Switch
                value={biometriaActiva}
                onValueChange={toggleBiometria}
                disabled={!hardwareDisponible || loadingBiometria}
                trackColor={{ false: "#cbd5e1", true: colors.primary }}
                thumbColor={biometriaActiva ? "#ffffff" : "#f1f5f9"}
              />
            </View>
          </View>

          {/* CONTROL DE PESTAÑAS */}
          <View
            style={[
              styles.segmentedControl,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.segmentBtn,
                tabActiva === "password" && { backgroundColor: colors.primary },
              ]}
              onPress={() => setTabActiva("password")}
            >
              <Ionicons
                name="lock-closed"
                size={16}
                color={tabActiva === "password" ? "#ffffff" : colors.subtext}
              />
              <Text
                style={[
                  styles.segmentText,
                  { color: tabActiva === "password" ? "#ffffff" : colors.text },
                ]}
              >
                Contraseña
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentBtn,
                tabActiva === "preguntas" && {
                  backgroundColor: colors.primary,
                },
              ]}
              onPress={() => setTabActiva("preguntas")}
            >
              <Ionicons
                name="shield-checkmark"
                size={16}
                color={tabActiva === "preguntas" ? "#ffffff" : colors.subtext}
              />
              <Text
                style={[
                  styles.segmentText,
                  {
                    color: tabActiva === "preguntas" ? "#ffffff" : colors.text,
                  },
                ]}
              >
                Preguntas Secretas
              </Text>
            </TouchableOpacity>
          </View>

          {/* SECCIÓN 1: CONTRASEÑA */}
          {tabActiva === "password" ? (
            <View style={styles.tabContent}>
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.cardHeaderRow}>
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Ionicons
                      name="key-outline"
                      size={18}
                      color={colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                      Cambio de Credenciales
                    </Text>
                    <Text style={[styles.cardSub, { color: colors.subtext }]}>
                      Ingresa tu clave actual para desbloquear la asignación de
                      una nueva contraseña.
                    </Text>
                  </View>
                </View>

                {/* PASO 1: CONTRASEÑA ACTUAL */}
                <Text style={[styles.inputLabel, { color: colors.text }]}>
                  Contraseña Actual *
                </Text>
                <View
                  style={[
                    styles.inputWrapper,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: actualVerificada ? "#16a34a" : colors.border,
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Escribe tu clave actual..."
                    placeholderTextColor={colors.subtext}
                    secureTextEntry={!showPassActual}
                    value={passwordActual}
                    onChangeText={setPasswordActual}
                    autoCapitalize="none"
                  />
                  {verificandoActual && (
                    <ActivityIndicator size="small" color={colors.primary} />
                  )}
                  {actualVerificada && (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color="#16a34a"
                      style={{ marginRight: 6 }}
                    />
                  )}
                  <TouchableOpacity
                    onPress={() => setShowPassActual(!showPassActual)}
                  >
                    <Ionicons
                      name={showPassActual ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color={colors.subtext}
                    />
                  </TouchableOpacity>
                </View>

                {/* PASO 2: NUEVA CONTRASEÑA */}
                {actualVerificada && (
                  <View style={styles.desplegableNuevoPass}>
                    <View
                      style={[
                        styles.infoAlert,
                        {
                          backgroundColor: isDark ? "#082f49" : "#eff6ff",
                          borderColor: isDark ? "#0284c7" : "#bfdbfe",
                        },
                      ]}
                    >
                      <Ionicons
                        name="information-circle"
                        size={16}
                        color="#0284c7"
                      />
                      <Text
                        style={[
                          styles.infoAlertText,
                          { color: isDark ? "#7dd3fc" : "#0369a1" },
                        ]}
                      >
                        Identidad verificada. Ahora puedes definir tu nueva
                        clave.
                      </Text>
                    </View>

                    <Text style={[styles.inputLabel, { color: colors.text }]}>
                      Nueva Contraseña *
                    </Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        {
                          backgroundColor: colors.inputBg,
                          borderColor:
                            strengthScore === 100 ? "#16a34a" : colors.border,
                        },
                      ]}
                    >
                      <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="••••••••"
                        placeholderTextColor={colors.subtext}
                        secureTextEntry={!showPassNueva}
                        value={passwordNueva}
                        onChangeText={setPasswordNueva}
                        autoCapitalize="none"
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassNueva(!showPassNueva)}
                      >
                        <Ionicons
                          name={
                            showPassNueva ? "eye-off-outline" : "eye-outline"
                          }
                          size={18}
                          color={colors.subtext}
                        />
                      </TouchableOpacity>
                    </View>

                    {/* BARRA DE FORTALEZA */}
                    <View
                      style={[
                        styles.strengthTrack,
                        { backgroundColor: colors.inputBg },
                      ]}
                    >
                      <View
                        style={[
                          styles.strengthFill,
                          {
                            width: `${strengthScore}%`,
                            backgroundColor: strengthColor,
                          },
                        ]}
                      />
                    </View>

                    {/* REQUISITOS EN TIEMPO REAL */}
                    <View
                      style={[
                        styles.reqBox,
                        {
                          backgroundColor: colors.inputBg,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text style={[styles.reqTitle, { color: colors.text }]}>
                        Requisitos de seguridad:
                      </Text>
                      <View style={styles.reqItem}>
                        <Ionicons
                          name={
                            passwordNueva.length >= 8
                              ? "checkmark-circle"
                              : "ellipse-outline"
                          }
                          size={14}
                          color={
                            passwordNueva.length >= 8
                              ? "#16a34a"
                              : colors.subtext
                          }
                        />
                        <Text
                          style={[
                            styles.reqText,
                            {
                              color:
                                passwordNueva.length >= 8
                                  ? colors.text
                                  : colors.subtext,
                            },
                          ]}
                        >
                          Mínimo 8 caracteres
                        </Text>
                      </View>
                      <View style={styles.reqItem}>
                        <Ionicons
                          name={
                            /[A-Z]/.test(passwordNueva)
                              ? "checkmark-circle"
                              : "ellipse-outline"
                          }
                          size={14}
                          color={
                            /[A-Z]/.test(passwordNueva)
                              ? "#16a34a"
                              : colors.subtext
                          }
                        />
                        <Text
                          style={[
                            styles.reqText,
                            {
                              color: /[A-Z]/.test(passwordNueva)
                                ? colors.text
                                : colors.subtext,
                            },
                          ]}
                        >
                          Al menos una letra mayúscula
                        </Text>
                      </View>
                      <View style={styles.reqItem}>
                        <Ionicons
                          name={
                            /[0-9]/.test(passwordNueva)
                              ? "checkmark-circle"
                              : "ellipse-outline"
                          }
                          size={14}
                          color={
                            /[0-9]/.test(passwordNueva)
                              ? "#16a34a"
                              : colors.subtext
                          }
                        />
                        <Text
                          style={[
                            styles.reqText,
                            {
                              color: /[0-9]/.test(passwordNueva)
                                ? colors.text
                                : colors.subtext,
                            },
                          ]}
                        >
                          Al menos un número
                        </Text>
                      </View>
                      <View style={styles.reqItem}>
                        <Ionicons
                          name={
                            /[^A-Za-z0-9]/.test(passwordNueva)
                              ? "checkmark-circle"
                              : "ellipse-outline"
                          }
                          size={14}
                          color={
                            /[^A-Za-z0-9]/.test(passwordNueva)
                              ? "#16a34a"
                              : colors.subtext
                          }
                        />
                        <Text
                          style={[
                            styles.reqText,
                            {
                              color: /[^A-Za-z0-9]/.test(passwordNueva)
                                ? colors.text
                                : colors.subtext,
                            },
                          ]}
                        >
                          Un carácter especial (!@#$%...)
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.inputLabel, { color: colors.text }]}>
                      Repetir Nueva Contraseña *
                    </Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        {
                          backgroundColor: colors.inputBg,
                          borderColor:
                            passwordConfirmacion &&
                            passwordNueva === passwordConfirmacion
                              ? "#16a34a"
                              : colors.border,
                        },
                      ]}
                    >
                      <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="••••••••"
                        placeholderTextColor={colors.subtext}
                        secureTextEntry={!showPassConfirm}
                        value={passwordConfirmacion}
                        onChangeText={setPasswordConfirmacion}
                        autoCapitalize="none"
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassConfirm(!showPassConfirm)}
                      >
                        <Ionicons
                          name={
                            showPassConfirm ? "eye-off-outline" : "eye-outline"
                          }
                          size={18}
                          color={colors.subtext}
                        />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.btnSubmit,
                        {
                          backgroundColor: colors.primary,
                          opacity:
                            strengthScore < 100 ||
                            passwordNueva !== passwordConfirmacion ||
                            guardandoPassword
                              ? 0.5
                              : 1,
                        },
                      ]}
                      disabled={
                        strengthScore < 100 ||
                        passwordNueva !== passwordConfirmacion ||
                        guardandoPassword
                      }
                      onPress={handleCambiarPassword}
                      activeOpacity={0.85}
                    >
                      {guardandoPassword ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                      ) : (
                        <>
                          <Ionicons
                            name="shield-checkmark"
                            size={16}
                            color="#ffffff"
                          />
                          <Text style={styles.btnSubmitText}>
                            Actualizar Contraseña
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          ) : (
            /* SECCIÓN 2: PREGUNTAS DE SEGURIDAD */
            <View style={styles.tabContent}>
              {/* BANNER DINÁMICO DE ESTADO */}
              <View
                style={[
                  styles.statusBanner,
                  estadoPreguntas?.tiene_preguntas
                    ? {
                        backgroundColor: isDark ? "#052e16" : "#f0fdf4",
                        borderColor: isDark ? "#16a34a" : "#bbf7d0",
                      }
                    : {
                        backgroundColor: isDark ? "#451a03" : "#fffbeb",
                        borderColor: isDark ? "#ca8a04" : "#fde68a",
                      },
                ]}
              >
                <Ionicons
                  name={
                    estadoPreguntas?.tiene_preguntas
                      ? "shield-checkmark"
                      : "alert-circle"
                  }
                  size={20}
                  color={
                    estadoPreguntas?.tiene_preguntas ? "#16a34a" : "#d97706"
                  }
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.statusBannerTitle,
                      {
                        color: estadoPreguntas?.tiene_preguntas
                          ? "#16a34a"
                          : "#d97706",
                      },
                    ]}
                  >
                    {estadoPreguntas?.tiene_preguntas
                      ? "Preguntas Configuradas"
                      : "Seguridad Incompleta"}
                  </Text>
                  <Text
                    style={[styles.statusBannerDesc, { color: colors.subtext }]}
                  >
                    {estadoPreguntas?.tiene_preguntas
                      ? "Tu cuenta ya posee las 3 preguntas de recuperación. Para actualizarlas debes completar nuevamente todas las respuestas."
                      : "Aún no has configurado tus preguntas secretas. Redáctalas para garantizar la recuperación de tu acceso."}
                  </Text>
                </View>
              </View>

              {/* BLOQUE PREGUNTA 1 */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.inputLabel, { color: colors.text }]}>
                  Pregunta Personalizada 1 *
                </Text>
                <TextInput
                  style={[
                    styles.inputSingle,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Ej: ¿Cuál es el nombre de mi primera mascota?"
                  placeholderTextColor={colors.subtext}
                  value={pregunta1}
                  onChangeText={setPregunta1}
                />
                <Text
                  style={[
                    styles.inputLabel,
                    { color: colors.text, marginTop: 10 },
                  ]}
                >
                  Respuesta Secreta 1 *
                </Text>
                <TextInput
                  style={[
                    styles.inputSingle,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Escribe tu respuesta..."
                  placeholderTextColor={colors.subtext}
                  secureTextEntry
                  value={respuesta1}
                  onChangeText={setRespuesta1}
                />
              </View>

              {/* BLOQUE PREGUNTA 2 */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.inputLabel, { color: colors.text }]}>
                  Pregunta Personalizada 2 *
                </Text>
                <TextInput
                  style={[
                    styles.inputSingle,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Ej: ¿En qué ciudad conocí a mi mejor amigo?"
                  placeholderTextColor={colors.subtext}
                  value={pregunta2}
                  onChangeText={setPregunta2}
                />
                <Text
                  style={[
                    styles.inputLabel,
                    { color: colors.text, marginTop: 10 },
                  ]}
                >
                  Respuesta Secreta 2 *
                </Text>
                <TextInput
                  style={[
                    styles.inputSingle,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Escribe tu respuesta..."
                  placeholderTextColor={colors.subtext}
                  secureTextEntry
                  value={respuesta2}
                  onChangeText={setRespuesta2}
                />
              </View>

              {/* BLOQUE PREGUNTA 3 */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.inputLabel, { color: colors.text }]}>
                  Pregunta Personalizada 3 *
                </Text>
                <TextInput
                  style={[
                    styles.inputSingle,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Ej: ¿Cuál fue el modelo de mi primer auto?"
                  placeholderTextColor={colors.subtext}
                  value={pregunta3}
                  onChangeText={setPregunta3}
                />
                <Text
                  style={[
                    styles.inputLabel,
                    { color: colors.text, marginTop: 10 },
                  ]}
                >
                  Respuesta Secreta 3 *
                </Text>
                <TextInput
                  style={[
                    styles.inputSingle,
                    {
                      backgroundColor: colors.inputBg,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Escribe tu respuesta..."
                  placeholderTextColor={colors.subtext}
                  secureTextEntry
                  value={respuesta3}
                  onChangeText={setRespuesta3}
                />
              </View>

              <TouchableOpacity
                style={[styles.btnSubmit, { backgroundColor: colors.primary }]}
                onPress={handleValidarPreguntas}
                activeOpacity={0.85}
              >
                <Ionicons name="save-outline" size={16} color="#ffffff" />
                <Text style={styles.btnSubmitText}>
                  {estadoPreguntas?.tiene_preguntas
                    ? "Actualizar Preguntas"
                    : "Establecer Preguntas"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}

      {/* MODAL DE CONFIRMACIÓN CON CONTRASEÑA PARA PREGUNTAS */}
      <Modal
        visible={modalConfirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          !guardandoPreguntas && setModalConfirmVisible(false)
        }
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.confirmDialog,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.warningCircle,
                { backgroundColor: isDark ? "#451a03" : "#fef3c7" },
              ]}
            >
              <Ionicons name="lock-closed" size={26} color="#d97706" />
            </View>

            <Text style={[styles.confirmTitle, { color: colors.text }]}>
              Confirmar Identidad
            </Text>
            <Text style={[styles.confirmMessage, { color: colors.subtext }]}>
              Por tu seguridad, ingresa tu contraseña actual para confirmar el
              cambio de preguntas de recuperación.
            </Text>

            <TextInput
              style={[
                styles.inputSingle,
                {
                  width: "100%",
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                  color: colors.text,
                  marginBottom: 16,
                },
              ]}
              placeholder="••••••••"
              placeholderTextColor={colors.subtext}
              secureTextEntry
              value={passConfirmPreguntas}
              onChangeText={setPassConfirmPreguntas}
            />

            <View style={styles.confirmButtonsRow}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setModalConfirmVisible(false)}
                disabled={guardandoPreguntas}
              >
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.deleteBtn, { backgroundColor: colors.primary }]}
                onPress={handleGuardarPreguntas}
                disabled={guardandoPreguntas}
              >
                {guardandoPreguntas ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.btnSubmitText}>Confirmar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  scrollContent: { padding: 16, paddingBottom: 95 },

  /* ESTILOS DE LA BIOMETRÍA */
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  optionSub: {
    fontSize: 11,
    marginTop: 2,
  },

  segmentedControl: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 14,
    padding: 3,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 11,
  },
  segmentText: { fontSize: 12.5, fontWeight: "bold" },
  tabContent: { gap: 12 },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    marginBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 15, fontWeight: "bold" },
  cardSub: { fontSize: 11.5, marginTop: 2, lineHeight: 16 },
  inputLabel: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  input: { flex: 1, fontSize: 13 },
  inputSingle: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
    marginTop: 4,
  },
  desplegableNuevoPass: { gap: 8, marginTop: 8 },
  infoAlert: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  infoAlertText: { flex: 1, fontSize: 11.5, lineHeight: 16 },
  strengthTrack: {
    height: 5,
    borderRadius: 2.5,
    overflow: "hidden",
    marginVertical: 4,
  },
  strengthFill: { height: "100%", borderRadius: 2.5 },
  reqBox: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  reqTitle: { fontSize: 11.5, fontWeight: "700", marginBottom: 2 },
  reqItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  reqText: { fontSize: 11 },
  btnSubmit: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 46,
    borderRadius: 12,
    marginTop: 10,
  },
  btnSubmitText: { color: "#ffffff", fontSize: 13.5, fontWeight: "bold" },
  statusBanner: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  statusBannerTitle: { fontSize: 13, fontWeight: "bold" },
  statusBannerDesc: { fontSize: 11.5, marginTop: 2, lineHeight: 16 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },
  confirmDialog: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
  },
  warningCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  confirmTitle: { fontSize: 17, fontWeight: "bold", marginBottom: 6 },
  confirmMessage: {
    fontSize: 12.5,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 14,
  },
  confirmButtonsRow: { flexDirection: "row", gap: 10, width: "100%" },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: { fontSize: 13, fontWeight: "700" },
  deleteBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
