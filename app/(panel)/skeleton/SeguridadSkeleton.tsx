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
      {/* 1. TARJETA DE ACCESO BIOMÉTRICO (SUPERIOR) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.optionRow}>
          <View style={styles.optionInfo}>
            <PulseBox width={38} height={38} borderRadius={19} />
            <View style={{ flex: 1, gap: 4 }}>
              <PulseBox width={125} height={14} borderRadius={4} />
              <PulseBox width="85%" height={11} borderRadius={3} />
            </View>
          </View>
          <PulseBox width={50} height={28} borderRadius={14} />
        </View>
      </View>

      {/* 2. PESTAÑAS (SEGMENTED CONTROL) */}
      <View
        style={[
          styles.segmentedControl,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="48%" height={34} borderRadius={11} />
        <PulseBox width="48%" height={34} borderRadius={11} />
      </View>

      {/* 3. TARJETA FORMULARIO: CAMBIO DE CONTRASEÑA */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {/* Encabezado con icono */}
        <View style={styles.cardHeaderRow}>
          <PulseBox width={36} height={36} borderRadius={18} />
          <View style={{ flex: 1, gap: 4 }}>
            <PulseBox width={160} height={15} borderRadius={4} />
            <PulseBox width="92%" height={11} borderRadius={3} />
          </View>
        </View>

        {/* Contraseña actual */}
        <PulseBox
          width={125}
          height={12}
          borderRadius={3}
          style={{ marginTop: 6 }}
        />
        <PulseBox
          width="100%"
          height={44}
          borderRadius={10}
          style={{ marginTop: 4, marginBottom: 12 }}
        />

        {/* Nueva contraseña */}
        <PulseBox width={120} height={12} borderRadius={3} />
        <PulseBox
          width="100%"
          height={44}
          borderRadius={10}
          style={{ marginTop: 4 }}
        />

        {/* Barra de fortaleza */}
        <PulseBox
          width="100%"
          height={5}
          borderRadius={2.5}
          style={{ marginVertical: 6 }}
        />

        {/* Caja de requisitos */}
        <View
          style={[
            styles.reqBox,
            { backgroundColor: colors.inputBg, borderColor: colors.border },
          ]}
        >
          <PulseBox
            width={140}
            height={11}
            borderRadius={3}
            style={{ marginBottom: 4 }}
          />
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.reqItem}>
              <PulseBox width={14} height={14} borderRadius={7} />
              <PulseBox width={`${55 + i * 8}%`} height={10} borderRadius={3} />
            </View>
          ))}
        </View>

        {/* Repetir contraseña */}
        <PulseBox
          width={150}
          height={12}
          borderRadius={3}
          style={{ marginTop: 8 }}
        />
        <PulseBox
          width="100%"
          height={44}
          borderRadius={10}
          style={{ marginTop: 4, marginBottom: 12 }}
        />

        {/* Botón de envío */}
        <PulseBox width="100%" height={46} borderRadius={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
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
  segmentedControl: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 14,
    padding: 3,
    marginBottom: 14,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  reqBox: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
    marginVertical: 6,
  },
  reqItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
