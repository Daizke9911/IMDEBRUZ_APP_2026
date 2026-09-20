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
      ])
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

export default function AtletaDashboardSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* 1. TARJETA DE BIENVENIDA */}
      <View
        style={[
          styles.welcomeCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.welcomeInfo}>
          <PulseBox width={100} height={12} borderRadius={4} />
          <PulseBox
            width="80%"
            height={20}
            borderRadius={5}
            style={{ marginTop: 6 }}
          />
          <View style={styles.disciplinasWrapper}>
            <PulseBox width={75} height={20} borderRadius={6} />
            <PulseBox width={65} height={20} borderRadius={6} />
          </View>
        </View>
        <PulseBox width={56} height={56} borderRadius={28} />
      </View>

      {/* 2. BANNER DE CHECK-IN DIARIO */}
      <View
        style={[
          styles.checkInCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width={44} height={44} borderRadius={22} style={{ marginRight: 12 }} />
        <View style={{ flex: 1, gap: 5 }}>
          <PulseBox width="60%" height={14} borderRadius={4} />
          <PulseBox width="85%" height={11} borderRadius={4} />
        </View>
        <PulseBox width={16} height={16} borderRadius={8} />
      </View>

      {/* 3. SECCIÓN: FICHA FÍSICA ACTUAL (CUADRÍCULA 2x2) */}
      <PulseBox
        width={130}
        height={15}
        borderRadius={4}
        style={{ marginBottom: 10 }}
      />
      <View style={styles.metricsGrid}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.metricCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <PulseBox width={32} height={32} borderRadius={16} style={{ marginBottom: 8 }} />
            <PulseBox width="55%" height={18} borderRadius={4} />
            <PulseBox width="70%" height={11} borderRadius={4} style={{ marginTop: 5 }} />
            <PulseBox width="85%" height={10} borderRadius={3} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>

      {/* 4. SECCIÓN: ACCESOS RÁPIDOS */}
      <PulseBox
        width={120}
        height={15}
        borderRadius={4}
        style={{ marginBottom: 10 }}
      />
      <View style={styles.quickActionsRow}>
        {[1, 2].map((i) => (
          <View
            key={i}
            style={[
              styles.quickActionCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <PulseBox width={40} height={40} borderRadius={20} style={{ marginBottom: 10 }} />
            <PulseBox width="60%" height={14} borderRadius={4} />
            <PulseBox width="80%" height={11} borderRadius={4} style={{ marginTop: 4 }} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    paddingBottom: 95,
  },
  welcomeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  welcomeInfo: {
    flex: 1,
    marginRight: 10,
  },
  disciplinasWrapper: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
  },
  checkInCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    padding: 14,
    borderRadius: 14,
    marginBottom: 18,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: 18,
  },
  metricCard: {
    width: "48%",
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
});