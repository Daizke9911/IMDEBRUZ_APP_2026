import React from "react";
import { View, Image, StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

interface BackgroundWatermarkProps {
  opacity?: number;
  size?: number;
}

export default function BackgroundWatermark({
  opacity = 0.05,
  size = width * 0.75,
}: BackgroundWatermarkProps) {
  return (
    <View style={styles.container} pointerEvents="none">
      <Image
        source={require("@/assets/images/olympus_logo.png")}
        style={[
          styles.logo,
          {
            width: size,
            height: size,
            opacity: opacity,
          },
        ]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 0,
  },
  logo: {
    tintColor: "#0284c7", // Opcional: unifica el tono con el color corporativo
  },
});
