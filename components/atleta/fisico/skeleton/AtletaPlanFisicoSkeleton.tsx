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

export default function AtletaPlanFisicoSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.encabezadoRow}>
        <PulseBox width={46} height={46} borderRadius={23} />
        <View style={{ flex: 1, gap: 6, marginLeft: 12 }}>
          <PulseBox width="45%" height={20} borderRadius={4} />
          <PulseBox width="30%" height={12} borderRadius={4} />
        </View>
      </View>

      {/* SECCION ACTIVO */}
      <View style={styles.seccionHeader}>
        <PulseBox width={8} height={8} borderRadius={4} />
        <PulseBox width={100} height={14} borderRadius={4} />
      </View>

      {/* PLAN CARD SKELETON */}
      <View
        style={[
          styles.planCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.planHeaderRow}>
          <PulseBox width={65} height={20} borderRadius={10} />
          <PulseBox width={16} height={16} borderRadius={4} />
        </View>
        <PulseBox width="80%" height={16} borderRadius={4} style={{ marginLeft: 14, marginBottom: 8 }} />
        <View style={styles.planMetaRow}>
          <PulseBox width="40%" height={12} borderRadius={4} />
          <PulseBox width="20%" height={12} borderRadius={4} />
        </View>
        <PulseBox width="90%" height={12} borderRadius={4} style={{ marginLeft: 14, marginBottom: 4 }} />
        <PulseBox width="60%" height={12} borderRadius={4} style={{ marginLeft: 14, marginBottom: 14 }} />
      </View>

      {/* HISTORIAL HEADER */}
      <View style={[styles.seccionHeader, { marginTop: 8 }]}>
        <PulseBox width={8} height={8} borderRadius={4} />
        <PulseBox width={120} height={14} borderRadius={4} />
      </View>

      {/* PLAN CARD SKELETON HISTORIAL */}
      <View
        style={[
          styles.planCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.planHeaderRow}>
          <PulseBox width={65} height={20} borderRadius={10} />
          <PulseBox width={16} height={16} borderRadius={4} />
        </View>
        <PulseBox width="70%" height={16} borderRadius={4} style={{ marginLeft: 14, marginBottom: 8 }} />
        <View style={styles.planMetaRow}>
          <PulseBox width="45%" height={12} borderRadius={4} />
          <PulseBox width="25%" height={12} borderRadius={4} />
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    width: "100%",
    paddingBottom: 20,
  },
  encabezadoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  seccionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  planCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 14,
    overflow: "hidden",
  },
  planHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
  },
  planMetaRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
});
