import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeMode = "light" | "dark";

export interface AccentTheme {
  id: string;
  nombre: string;
  esDual: boolean;
  colores: [string, string];
  primary: string;
  secondary: string;
  primarySoft: string;
  bgLight: [string, string, string];
  bgDark: [string, string, string];
  cardLight: string;
  cardDark: string;
  borderLight: string;
  borderDark: string;
}

export const PALETA_DEFAULT_ID = "azul";

export const PALETAS_DISPONIBLES: AccentTheme[] = [
  {
    id: "azul",
    nombre: "Azul Olympus (Por Defecto)",
    esDual: false,
    colores: ["#0284c7", "#0284c7"],
    primary: "#0284c7",
    secondary: "#0369a1",
    primarySoft: "#e0f2fe",
    bgLight: ["#f0f9ff", "#e0f2fe", "#bae6fd"],
    bgDark: ["#051329", "#0a1f3d", "#0f2c56"],
    cardLight: "#ffffff",
    cardDark: "#0d2242",
    borderLight: "#bfdbfe",
    borderDark: "#1e3a5f",
  },
  {
    id: "verde",
    nombre: "Verde Esmeralda",
    esDual: false,
    colores: ["#16a34a", "#16a34a"],
    primary: "#16a34a",
    secondary: "#15803d",
    primarySoft: "#dcfce7",
    bgLight: ["#f0fdf4", "#dcfce7", "#bbf7d0"],
    bgDark: ["#041f12", "#062e1b", "#094026"],
    cardLight: "#ffffff",
    cardDark: "#0c3621",
    borderLight: "#bbf7d0",
    borderDark: "#14532d",
  },
  {
    id: "naranja",
    nombre: "Naranja Fuego",
    esDual: false,
    colores: ["#ea580c", "#ea580c"],
    primary: "#ea580c",
    secondary: "#c2410c",
    primarySoft: "#ffedd5",
    bgLight: ["#fff7ed", "#ffedd5", "#fed7aa"],
    bgDark: ["#240e04", "#361607", "#4d200b"],
    cardLight: "#ffffff",
    cardDark: "#3a1a0b",
    borderLight: "#fed7aa",
    borderDark: "#60270a",
  },
  {
    id: "purpura",
    nombre: "Púrpura Real",
    esDual: false,
    colores: ["#7c3aed", "#7c3aed"],
    primary: "#7c3aed",
    secondary: "#6d28d9",
    primarySoft: "#f3e8ff",
    bgLight: ["#faf5ff", "#f3e8ff", "#e9d5ff"],
    bgDark: ["#170b29", "#241140", "#331859"],
    cardLight: "#ffffff",
    cardDark: "#261344",
    borderLight: "#e9d5ff",
    borderDark: "#4c1d95",
  },
  {
    id: "rojo",
    nombre: "Rojo Pasión",
    esDual: false,
    colores: ["#e11d48", "#e11d48"],
    primary: "#e11d48",
    secondary: "#be123c",
    primarySoft: "#ffe4e6",
    bgLight: ["#fff1f2", "#ffe4e6", "#fecdd3"],
    bgDark: ["#260810", "#3b0c19", "#521223"],
    cardLight: "#ffffff",
    cardDark: "#3d0e1b",
    borderLight: "#fecdd3",
    borderDark: "#6d1027",
  },
  {
    id: "dual_oceano",
    nombre: "Océano & Cian",
    esDual: true,
    colores: ["#0284c7", "#06b6d4"],
    primary: "#0284c7",
    secondary: "#06b6d4",
    primarySoft: "#cffafe",
    bgLight: ["#f0f9ff", "#e0f7fa", "#ccfbf1"],
    bgDark: ["#031826", "#06263b", "#083344"],
    cardLight: "#ffffff",
    cardDark: "#09293d",
    borderLight: "#a5f3fc",
    borderDark: "#155e75",
  },
  {
    id: "dual_atardecer",
    nombre: "Fuego & Rosa",
    esDual: true,
    colores: ["#f97316", "#e11d48"],
    primary: "#f97316",
    secondary: "#e11d48",
    primarySoft: "#fee2e2",
    bgLight: ["#fff7ed", "#fdf2f8", "#fce7f3"],
    bgDark: ["#240d16", "#361220", "#471427"],
    cardLight: "#ffffff",
    cardDark: "#381321",
    borderLight: "#fbcfe8",
    borderDark: "#6b1836",
  },
  {
    id: "dual_aurora",
    nombre: "Aurora Boreal",
    esDual: true,
    colores: ["#8b5cf6", "#10b981"],
    primary: "#8b5cf6",
    secondary: "#10b981",
    primarySoft: "#d1fae5",
    bgLight: ["#faf5ff", "#f0fdf4", "#dcfce7"],
    bgDark: ["#150e26", "#0e1f24", "#092921"],
    cardLight: "#ffffff",
    cardDark: "#181d2f",
    borderLight: "#c7d2fe",
    borderDark: "#223547",
  },
];

export interface ThemeColors {
  background: string;
  screenGradient: [string, string, string];
  card: string;
  border: string;
  text: string;
  subtext: string;
  inputBg: string;
  danger: string;
  isDark: boolean;
  accent: AccentTheme;
  primary: string;
  secondary: string;
  primarySoft: string;
  gradientColors: [string, string];
  isDual: boolean;
  esDefault: boolean;
}

interface ThemeContextProps {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  currentAccent: AccentTheme;
  toggleMode: () => Promise<void>;
  setAccentColor: (accentId: string) => Promise<void>;
  resetToDefault: () => Promise<void>;
}

const THEME_MODE_KEY = "app_local_mode";
const THEME_ACCENT_KEY = "app_local_accent";

const ThemeContext = createContext<ThemeContextProps>({} as ThemeContextProps);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("light");
  const [accentId, setAccentId] = useState<string>(PALETA_DEFAULT_ID);

  useEffect(() => {
    const cargarPreferencias = async () => {
      try {
        const [savedMode, savedAccent] = await Promise.all([
          AsyncStorage.getItem(THEME_MODE_KEY),
          AsyncStorage.getItem(THEME_ACCENT_KEY),
        ]);

        if (savedMode === "dark" || savedMode === "light") {
          setMode(savedMode);
        }
        if (
          savedAccent &&
          PALETAS_DISPONIBLES.some((p) => p.id === savedAccent)
        ) {
          setAccentId(savedAccent);
        }
      } catch {
        setMode("light");
        setAccentId(PALETA_DEFAULT_ID);
      }
    };
    cargarPreferencias();
  }, []);

  const toggleMode = async () => {
    const nuevoModo = mode === "light" ? "dark" : "light";
    setMode(nuevoModo);
    await AsyncStorage.setItem(THEME_MODE_KEY, nuevoModo);
  };

  const setAccentColor = async (id: string) => {
    setAccentId(id);
    await AsyncStorage.setItem(THEME_ACCENT_KEY, id);
  };

  const resetToDefault = async () => {
    setMode("light");
    setAccentId(PALETA_DEFAULT_ID);
    await AsyncStorage.removeItem(THEME_MODE_KEY);
    await AsyncStorage.removeItem(THEME_ACCENT_KEY);
  };

  const accent =
    PALETAS_DISPONIBLES.find((p) => p.id === accentId) ||
    PALETAS_DISPONIBLES[0];
  const isDark = mode === "dark";
  const esDefault = accent.id === PALETA_DEFAULT_ID && !isDark;

  const colors: ThemeColors = {
    background: isDark ? accent.bgDark[0] : accent.bgLight[0],
    screenGradient: isDark ? accent.bgDark : accent.bgLight,
    card: isDark ? accent.cardDark : accent.cardLight,
    border: isDark ? accent.borderDark : accent.borderLight,
    text: isDark ? "#f8fafc" : "#0f172a",
    subtext: isDark ? "#94a3b8" : "#64748b",
    inputBg: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.8)",
    danger: isDark ? "#f87171" : "#ef4444",
    isDark,
    accent,
    primary: accent.primary,
    secondary: accent.secondary,
    primarySoft: isDark ? "rgba(255, 255, 255, 0.08)" : accent.primarySoft,
    gradientColors: accent.colores,
    isDual: accent.esDual,
    esDefault,
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        isDark,
        colors,
        currentAccent: accent,
        toggleMode,
        setAccentColor,
        resetToDefault,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
