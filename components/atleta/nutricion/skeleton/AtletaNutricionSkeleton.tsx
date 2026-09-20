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

export default function AtletaNutricionSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* 1. SECCIÓN PRINCIPAL: META Y MEDIDOR CALÓRICO DE HOY */}
      <View
        style={[
          styles.todayCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.todayHeader}>
          <View style={{ flex: 1, gap: 4 }}>
            <PulseBox width="55%" height={18} borderRadius={4} />
            <PulseBox width="40%" height={12} borderRadius={4} />
          </View>
          <PulseBox width={88} height={32} borderRadius={8} />
        </View>

        {/* MEDIDOR DE 3 COLUMNAS */}
        <View
          style={[styles.gaugeContainer, { backgroundColor: colors.inputBg }]}
        >
          <View style={styles.gaugeItem}>
            <PulseBox width={45} height={20} borderRadius={4} />
            <PulseBox
              width={60}
              height={10}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
          <View
            style={[styles.gaugeDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.gaugeItem}>
            <PulseBox width={45} height={20} borderRadius={4} />
            <PulseBox
              width={55}
              height={10}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
          <View
            style={[styles.gaugeDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.gaugeItem}>
            <PulseBox width={40} height={20} borderRadius={4} />
            <PulseBox
              width={65}
              height={10}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
        </View>

        {/* BARRA DE PROGRESO */}
        <PulseBox width="100%" height={7} borderRadius={3.5} />

        {/* BITÁCORA DE COMIDAS */}
        <View style={styles.consumosBox}>
          <PulseBox
            width="50%"
            height={11}
            borderRadius={4}
            style={{ marginBottom: 4 }}
          />
          {[1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.consumoRowSkeleton,
                { borderBottomColor: colors.border },
              ]}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <PulseBox width="40%" height={13} borderRadius={4} />
                <PulseBox width="70%" height={10} borderRadius={4} />
              </View>
              <PulseBox width={65} height={16} borderRadius={4} />
            </View>
          ))}
        </View>
      </View>

      {/* 2. BANNER DE ROL TÉCNICO DEL ENTRENADOR */}
      <View
        style={[
          styles.coachRoleNotice,
          { backgroundColor: colors.inputBg, borderColor: colors.border },
        ]}
      >
        <PulseBox width={22} height={22} borderRadius={11} />
        <View style={{ flex: 1, gap: 4 }}>
          <PulseBox width="60%" height={13} borderRadius={4} />
          <PulseBox width="90%" height={11} borderRadius={4} />
        </View>
      </View>

      {/* 3. PLAN ACTIVO Y MACRONUTRIENTES */}
      <View
        style={[
          styles.planCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.planHeaderRow}>
          <PulseBox width={85} height={20} borderRadius={6} />
          <PulseBox width={90} height={12} borderRadius={4} />
        </View>
        <PulseBox width="70%" height={16} borderRadius={4} />
        <PulseBox width="95%" height={12} borderRadius={4} />

        {/* PASTILLAS DE MACROS */}
        <View style={styles.macrosRow}>
          <PulseBox width="31%" height={52} borderRadius={8} />
          <PulseBox width="31%" height={52} borderRadius={8} />
          <PulseBox width="31%" height={52} borderRadius={8} />
        </View>
      </View>

      {/* 4. SEMÁFORO SEMANAL DE ADHERENCIA */}
      <View
        style={[
          styles.adherenciaCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="55%" height={15} borderRadius={4} />
        <PulseBox
          width="45%"
          height={11}
          borderRadius={4}
          style={{ marginBottom: 6 }}
        />

        <View style={styles.semanaRow}>
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <View key={i} style={styles.diaCol}>
              <PulseBox width={20} height={10} borderRadius={3} />
              <PulseBox
                width={38}
                height={26}
                borderRadius={6}
                style={{ marginVertical: 3 }}
              />
              <PulseBox width={22} height={9} borderRadius={3} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    width: "100%",
  },
  todayCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  todayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  gaugeContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderRadius: 12,
  },
  gaugeItem: {
    alignItems: "center",
  },
  gaugeDivider: {
    width: 1,
    height: 26,
  },
  consumosBox: {
    marginTop: 4,
    gap: 6,
  },
  consumoRowSkeleton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 0.5,
  },
  coachRoleNotice: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  planCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  planHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  macrosRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 2,
  },
  adherenciaCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  semanaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  diaCol: {
    alignItems: "center",
  },
});
