import React from "react";
import { View, Image, StyleSheet, Dimensions } from "react-native";
import { useTheme } from "@/context/ThemeContext";

const { width } = Dimensions.get("window");

interface BackgroundWatermarkProps {
  opacity?: number;
  size?: number;
}

export default function BackgroundWatermark({
  opacity = 0.05,
  size = width * 0.75,
}: BackgroundWatermarkProps) {
  const { colors, isDark } = useTheme();

  const opacidadFinal = opacity ?? (isDark ? 0.03 : 0.05);

  return (
    <View
      style={[styles.container, { pointerEvents: "none" }]}
      pointerEvents="none"
    >
      <Image
        source={require("@/assets/images/olympus_logo.png")}
        style={[
          styles.logo,
          {
            width: size,
            height: size,
            opacity: opacidadFinal,
            tintColor: colors.primary,
          },
        ]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    zIndex: -1,
    elevation: -1,
  },
  logo: {},
});
