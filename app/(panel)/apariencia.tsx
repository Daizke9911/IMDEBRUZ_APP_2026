import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAlert } from "@/context/AlertContext";
import { useTheme, PALETAS_DISPONIBLES } from "@/context/ThemeContext";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";

export default function AjustesScreen() {
  const notify = useAlert();
  const {
    colors,
    isDark,
    toggleMode,
    currentAccent,
    setAccentColor,
    resetToDefault,
  } = useTheme();

  const handleRestablecerTema = async () => {
    await resetToDefault();
    notify.info(
      "Tema Restablecido",
      "Se ha recuperado el tema institucional por defecto (Azul Olympus).",
    );
  };

  const paletasSolidas = PALETAS_DISPONIBLES.filter((p) => !p.esDual);
  const paletasDuales = PALETAS_DISPONIBLES.filter((p) => p.esDual);

  return (
    <LinearGradient colors={colors.screenGradient} style={styles.container}>
      <BackgroundWatermark opacity={isDark ? 0.03 : 0.06} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* MODO CLARO / OSCURO */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          Entorno Visual
        </Text>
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
                  name={isDark ? "moon" : "sunny"}
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optionTitle, { color: colors.text }]}>
                  Modo Oscuro
                </Text>
                <Text style={[styles.optionSub, { color: colors.subtext }]}>
                  {isDark
                    ? "Interfaz oscura activa"
                    : "Interfaz clara clásica activa"}
                </Text>
              </View>
            </View>

            <Switch
              value={isDark}
              onValueChange={toggleMode}
              trackColor={{ false: "#cbd5e1", true: colors.primary }}
              thumbColor={isDark ? "#ffffff" : "#f1f5f9"}
            />
          </View>
        </View>

        {/* COLORES SÓLIDOS */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          Colores Principales (Sólidos)
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.palettesGrid}>
            {paletasSolidas.map((item) => {
              const seleccionado = currentAccent.id === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.colorButtonWrapper}
                  onPress={() => setAccentColor(item.id)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.colorCircle,
                      { backgroundColor: item.primary },
                      seleccionado && [
                        styles.colorCircleSelected,
                        { borderColor: colors.text },
                      ],
                    ]}
                  >
                    {seleccionado && (
                      <Ionicons name="checkmark" size={16} color="#ffffff" />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.colorLabel,
                      { color: seleccionado ? colors.primary : colors.subtext },
                      seleccionado && { fontWeight: "700" },
                    ]}
                    numberOfLines={1}
                  >
                    {item.nombre.split(" ")[0]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* COMBINACIONES DUALES */}
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          Combinaciones (Duales / Degradados)
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.dualGrid}>
            {paletasDuales.map((item) => {
              const seleccionado = currentAccent.id === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.dualCard,
                    {
                      borderColor: seleccionado
                        ? colors.primary
                        : colors.border,
                      backgroundColor: seleccionado
                        ? colors.primarySoft
                        : colors.inputBg,
                    },
                  ]}
                  onPress={() => setAccentColor(item.id)}
                  activeOpacity={0.75}
                >
                  <LinearGradient
                    colors={item.colores}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.dualSwatch}
                  >
                    {seleccionado && (
                      <Ionicons name="checkmark" size={14} color="#ffffff" />
                    )}
                  </LinearGradient>
                  <Text
                    style={[
                      styles.dualCardLabel,
                      { color: colors.text },
                      seleccionado && {
                        color: colors.primary,
                        fontWeight: "bold",
                      },
                    ]}
                  >
                    {item.nombre}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* BOTÓN RESTABLECER TEMA POR DEFECTO */}
        {!colors.esDefault && (
          <TouchableOpacity
            style={[
              styles.resetThemeBtn,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={handleRestablecerTema}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.resetIconBox,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name="refresh-outline"
                size={18}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.resetThemeTitle, { color: colors.text }]}>
                Restablecer Tema por Defecto
              </Text>
              <Text style={[styles.resetThemeSub, { color: colors.subtext }]}>
                Vuelve al color Azul Olympus y modo claro original
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  scrollArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    padding: 16,
    paddingBottom: 95,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 10,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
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
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },
  optionSub: {
    fontSize: 11,
    marginTop: 2,
  },
  palettesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    gap: 10,
  },
  colorButtonWrapper: {
    alignItems: "center",
    width: "18%",
    minWidth: 55,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  colorCircleSelected: {
    borderWidth: 2.5,
  },
  colorLabel: {
    fontSize: 9.5,
    textAlign: "center",
  },
  dualGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  dualCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  dualSwatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginBottom: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  dualCardLabel: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  resetThemeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  resetIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  resetThemeTitle: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  resetThemeSub: {
    fontSize: 11,
    marginTop: 2,
  },
});
