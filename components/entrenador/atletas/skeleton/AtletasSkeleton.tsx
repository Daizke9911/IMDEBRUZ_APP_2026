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

export default function AtletasSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* CABECERA: NOMBRE, CÉDULA Y PASTILLA DE DISCIPLINA */}
          <View style={styles.cardHeader}>
            <View style={styles.nameBlock}>
              <PulseBox width="65%" height={16} borderRadius={4} />
              <PulseBox
                width="45%"
                height={12}
                borderRadius={4}
                style={{ marginTop: 6 }}
              />
            </View>
            <PulseBox width={75} height={22} borderRadius={6} />
          </View>

          {/* CONTACTO */}
          <View style={styles.contactRow}>
            <PulseBox width={14} height={14} borderRadius={7} />
            <PulseBox width="40%" height={12} borderRadius={4} />
          </View>

          {/* BOTONERA DE ACCIONES INFERIOR */}
          <View style={[styles.actionsRow, { borderTopColor: colors.border }]}>
            <PulseBox width="28%" height={30} borderRadius={8} />
            <PulseBox width="28%" height={30} borderRadius={8} />
            <PulseBox width="22%" height={30} borderRadius={8} />
            <PulseBox width={36} height={30} borderRadius={8} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    width: "100%",
  },
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  nameBlock: {
    flex: 1,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
});
