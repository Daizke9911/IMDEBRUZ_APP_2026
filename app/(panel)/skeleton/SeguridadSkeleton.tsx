import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Animated,
  ViewStyle,
  DimensionValue,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";

interface PulseBoxProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  style?: ViewStyle | ViewStyle[];
}

function PulseBox({
  width = "100%",
  height = 16,
  borderRadius = 8,
  style,
}: PulseBoxProps) {
  const { isDark } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: isDark ? "#334155" : "#e2e8f0",
          opacity: pulseAnim,
        },
        style,
      ]}
    />
  );
}

export default function SeguridadSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* PESTAÑAS (SEGMENTED CONTROL) */}
      <View
        style={[
          styles.segmentedControl,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="48%" height={34} borderRadius={10} />
        <PulseBox width="48%" height={34} borderRadius={10} />
      </View>

      {/* BANNER INFORMATIVO */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="45%" height={16} borderRadius={4} />
        <PulseBox
          width="85%"
          height={12}
          borderRadius={4}
          style={{ marginTop: 6 }}
        />
      </View>

      {/* FORMULARIO */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="35%" height={12} borderRadius={4} />
        <PulseBox
          width="100%"
          height={44}
          borderRadius={10}
          style={{ marginTop: 6, marginBottom: 14 }}
        />

        <PulseBox width="40%" height={12} borderRadius={4} />
        <PulseBox
          width="100%"
          height={44}
          borderRadius={10}
          style={{ marginTop: 6, marginBottom: 14 }}
        />

        <PulseBox width="48%" height={12} borderRadius={4} />
        <PulseBox
          width="100%"
          height={44}
          borderRadius={10}
          style={{ marginTop: 6, marginBottom: 14 }}
        />

        <PulseBox
          width="100%"
          height={46}
          borderRadius={12}
          style={{ marginTop: 10 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: 12 },
  segmentedControl: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 14,
    padding: 3,
    marginBottom: 4,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
});
