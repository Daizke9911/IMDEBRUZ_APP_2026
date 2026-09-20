import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/context/ThemeContext";
import { useAlert } from "@/context/AlertContext";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

export default function InformacionScreen() {
  const { colors, isDark } = useTheme();
  const notify = useAlert();

  const [rolActivo, setRolActivo] = useState<"entrenador" | "atleta">("atleta");

  useEffect(() => {
    const obtenerRol = async () => {
      const rol = await AsyncStorage.getItem("rol_activo");
      if (rol === "entrenador" || rol === "atleta") {
        setRolActivo(rol);
      }
    };
    obtenerRol();
  }, []);

  const abrirEnlace = async (url: string) => {
    try {
      const compatible = await Linking.canOpenURL(url);
      if (compatible) {
        await Linking.openURL(url);
      } else {
        notify.warning("Aviso", "No se pudo abrir el enlace seleccionado.");
      }
    } catch {
      notify.error("Error", "Ocurrió un inconveniente al abrir la red social.");
    }
  };

  const esEntrenador = rolActivo === "entrenador";

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* CABECERA HERO CON LOGO OLYMPUS */}
        <View
          style={[
            styles.card,
            styles.heroCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.logoWrapper}>
            <Image
              source={require("@/assets/images/olympus_logo_borde_blanco.png")}
              style={styles.logoOlympus}
              resizeMode="contain"
            />
          </View>

          <Text style={[styles.heroTitle, { color: colors.text }]}>
            Olympus: Plataforma de Alto Rendimiento Deportivo
          </Text>

          <Text style={[styles.heroDesc, { color: colors.subtext }]}>
            Propuesta tecnológica integral desarrollada para optimizar los
            procesos administrativos, biomédicos y sociales del{" "}
            <Text style={{ fontWeight: "bold", color: colors.text }}>
              Instituto Municipal de Deporte del Municipio Bruzual (IMDEBRUZ)
            </Text>
            .
          </Text>
        </View>

        {/* FUNCIONALIDADES SEGÚN EL ROL EN SESIÓN */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
            {esEntrenador
              ? "Herramientas de Gestión Técnica"
              : "Tus Módulos de Seguimiento"}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {esEntrenador ? (
            // LISTADO DE CAPACIDADES PARA ENTRENADORES
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#3b0764" : "#faf5ff" },
                  ]}
                >
                  <Ionicons name="people-outline" size={17} color="#9333ea" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Nómina y Expedientes de Atletas
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Registro integral de datos personales, entorno familiar,
                    academia y morfología.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#451a03" : "#fef9c3" },
                  ]}
                >
                  <Ionicons name="calendar-outline" size={17} color="#ca8a04" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Agenda Anual y Asistencia en Campo
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Convocatorias a eventos, fases de entrenamiento y pases de
                    lista directos.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#450a0a" : "#fef2f2" },
                  ]}
                >
                  <Ionicons name="shield-outline" size={17} color="#ef4444" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Administración de Club Deportivo
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Inscripción y retiro de plantilla de atletas y cuerpo
                    técnico autorizado.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#052e16" : "#f0fdf4" },
                  ]}
                >
                  <Ionicons
                    name="restaurant-outline"
                    size={17}
                    color="#16a34a"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Prescripción Nutricional y Cineantropometría
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Dosificación calórica de macros y cálculo de grasa corporal
                    (Fórmula Yuhasz).
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={17}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Reportes Oficiales y Padrón en PDF
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Descarga directa de expedientes individuales y nómina
                    general deportiva.
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            // LISTADO DE CAPACIDADES PARA ATLETAS
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#052e16" : "#f0fdf4" },
                  ]}
                >
                  <Ionicons name="flame-outline" size={17} color="#16a34a" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Control y Adherencia Nutricional
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Contador diario de calorías consumidas versus la meta
                    asignada por tu entrenador.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons name="sparkles" size={17} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    OlympusBot: Asesor Nutricional IA
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Consultas instantáneas sobre recetas, opciones de meriendas
                    y comidas de recuperación.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#451a03" : "#fef9c3" },
                  ]}
                >
                  <Ionicons name="trophy-outline" size={17} color="#ca8a04" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Medallero y Logros Deportivos
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Registro de títulos obtenidos individualmente y en conjunto
                    con tu club.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#172554" : "#eff6ff" },
                  ]}
                >
                  <Ionicons name="podium-outline" size={17} color="#2563eb" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Ranking y Posición Clasificatoria
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Tabla de puntuación acumulada frente a compañeros y
                    deportistas del municipio.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View
                  style={[
                    styles.featureIconBox,
                    { backgroundColor: isDark ? "#3b0764" : "#faf5ff" },
                  ]}
                >
                  <Ionicons name="happy-outline" size={17} color="#9333ea" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.featureTitle, { color: colors.text }]}>
                    Termómetro de Estado de Ánimo
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.subtext }]}>
                    Reporte anímico diario con frases motivacionales y mensajes
                    de voz interactivos.
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* MARCO LEGAL VENEZOLANO */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          Marco Legal e Institucional
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.legalItem}>
            <View style={styles.legalHeader}>
              <Ionicons name="shield-checkmark" size={15} color="#16a34a" />
              <Text style={[styles.legalTitle, { color: colors.text }]}>
                Constitución de la República Bolivariana de Venezuela
              </Text>
            </View>
            <Text style={[styles.legalDesc, { color: colors.subtext }]}>
              Cumplimiento del Art. 110: Fomento del interés público de la
              ciencia, la tecnología y el acceso a la información.
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.legalItem}>
            <View style={styles.legalHeader}>
              <Ionicons name="code-slash" size={15} color={colors.primary} />
              <Text style={[styles.legalTitle, { color: colors.text }]}>
                Ley de Infogobierno y Decreto N° 3.390
              </Text>
            </View>
            <Text style={[styles.legalDesc, { color: colors.subtext }]}>
              Empleo prioritario de Software Libre y estándares abiertos en
              entes públicos (Laravel, PostgreSQL, React Native).
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.legalItem}>
            <View style={styles.legalHeader}>
              <Ionicons name="lock-closed" size={15} color="#d97706" />
              <Text style={[styles.legalTitle, { color: colors.text }]}>
                Protección de Datos Personales y Médicos
              </Text>
            </View>
            <Text style={[styles.legalDesc, { color: colors.subtext }]}>
              Control riguroso de roles, encriptación y privacidad en los datos
              biomédicos de menores y atletas.
            </Text>
          </View>
        </View>

        {/* FICHA TÉCNICA DE LA APLICACIÓN */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          Acerca de la Plataforma
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.subtext }]}>
              Plataforma
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              IMDEBRUZ Olympus
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.subtext }]}>
              Versión
            </Text>
            <View
              style={[
                styles.versionChip,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.versionChipText, { color: colors.primary }]}>
                v1.0.0 (Olympus 2026)
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.subtext }]}>
              Tecnologías
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              React Native • Expo SDK 54 • Laravel
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.subtext }]}>
              Seguridad
            </Text>
            <Text style={[styles.infoVal, { color: colors.text }]}>
              Sanctum Tokens • Cifrado Biométrico
            </Text>
          </View>
        </View>

        {/* CANALES Y REDES OFICIALES */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          Canales Institucionales
        </Text>
        <View
          style={[
            styles.card,
            styles.socialCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.socialBtn,
              { backgroundColor: "#fdf2f8", borderColor: "#fbcfe8" },
            ]}
            onPress={() =>
              abrirEnlace("https://www.instagram.com/imdebruzbruzual/")
            }
            activeOpacity={0.7}
          >
            <Ionicons name="logo-instagram" size={18} color="#e1306c" />
            <Text style={[styles.socialBtnText, { color: "#1e293b" }]}>
              @imdebruzbruzual
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.socialBtn,
              { backgroundColor: "#eff6ff", borderColor: "#bfdbfe" },
            ]}
            onPress={() =>
              abrirEnlace("https://www.facebook.com/imdebruz.bruzual.5/")
            }
            activeOpacity={0.7}
          >
            <Ionicons name="logo-facebook" size={18} color="#1877f2" />
            <Text style={[styles.socialBtnText, { color: "#1e293b" }]}>
              Imdebruz Bruzual
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.socialBtn,
              { backgroundColor: "#f8fafc", borderColor: "#e2e8f0" },
            ]}
            onPress={() =>
              abrirEnlace(
                "https://www.tiktok.com/@imdebruz.bruzual?_r=1&_t=ZS-96p9EOEr8BF",
              )
            }
            activeOpacity={0.7}
          >
            <Ionicons name="logo-tiktok" size={18} color="#000000" />
            <Text style={[styles.socialBtnText, { color: "#1e293b" }]}>
              @imdebruz.bruzual
            </Text>
          </TouchableOpacity>
        </View>

        {/* CRÉDITOS Y PIE */}
        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Desarrollado por Universitarios del Trayecto IV
          </Text>
          <Text style={[styles.footerSubText, { color: colors.subtext }]}>
            Universidad Politécnica Territorial de Yaracuy "Arístides Bastidas"
            (UPTYAB)
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 95,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  heroCard: {
    alignItems: "center",
    textAlign: "center",
    paddingVertical: 20,
  },
  logoWrapper: {
    width: 140,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  logoOlympus: {
    width: "100%",
    height: "100%",
  },
  badgeRolContexto: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 10,
  },
  badgeRolContextoText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 16.5,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 6,
    lineHeight: 22,
  },
  heroDesc: {
    fontSize: 12.5,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 6,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  featureIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  featureTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  legalItem: {
    gap: 4,
  },
  legalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legalTitle: {
    fontSize: 13,
    fontWeight: "700",
    flex: 1,
  },
  legalDesc: {
    fontSize: 12,
    lineHeight: 17,
    paddingLeft: 21,
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  infoLabel: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  infoVal: {
    fontSize: 13,
    fontWeight: "700",
  },
  versionChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  versionChipText: {
    fontSize: 11,
    fontWeight: "bold",
  },
  socialCard: {
    gap: 8,
  },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
  },
  socialBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  footerContainer: {
    alignItems: "center",
    marginTop: 10,
    paddingHorizontal: 14,
    gap: 2,
  },
  footerText: {
    fontSize: 11.5,
    fontWeight: "600",
    textAlign: "center",
  },
  footerSubText: {
    fontSize: 10.5,
    textAlign: "center",
    lineHeight: 15,
  },
});
