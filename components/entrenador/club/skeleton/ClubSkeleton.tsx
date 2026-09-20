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

export default function ClubSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* CABECERA INSTITUCIONAL */}
      <View
        style={[
          styles.clubHeaderCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.clubTopRow}>
          <PulseBox width={60} height={60} borderRadius={30} />
          <View style={styles.headerTexts}>
            <PulseBox width="70%" height={18} borderRadius={6} />
            <PulseBox width="45%" height={13} borderRadius={4} />
          </View>
        </View>

        <View style={[styles.metricsRow, { borderTopColor: colors.border }]}>
          <View style={styles.metricItem}>
            <PulseBox width={32} height={18} borderRadius={4} />
            <PulseBox
              width={64}
              height={11}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
          <View
            style={[styles.metricDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.metricItem}>
            <PulseBox width={32} height={18} borderRadius={4} />
            <PulseBox
              width={64}
              height={11}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
          <View
            style={[styles.metricDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.metricItem}>
            <PulseBox width={32} height={18} borderRadius={4} />
            <PulseBox
              width={64}
              height={11}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
        </View>
      </View>

      {/* PESTAÑAS (SEGMENTED CONTROL) */}
      <View
        style={[
          styles.segmentedControl,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="48%" height={34} borderRadius={11} />
        <PulseBox width="48%" height={34} borderRadius={11} />
      </View>

      {/* BARRA DE ACCIÓN: BUSCADOR + BOTÓN */}
      <View style={styles.actionsBar}>
        <PulseBox width="72%" height={42} borderRadius={12} />
        <PulseBox width="25%" height={42} borderRadius={12} />
      </View>

      {/* PLANTILLA DE ATLETAS (TARJETAS PULSANTES) */}
      <View style={styles.atletasList}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.atletaCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.atletaInfo}>
              <PulseBox width="60%" height={15} borderRadius={4} />
              <PulseBox
                width="40%"
                height={12}
                borderRadius={4}
                style={{ marginVertical: 6 }}
              />
              <View style={styles.tagsRow}>
                <PulseBox width={68} height={18} borderRadius={5} />
                <PulseBox width={54} height={18} borderRadius={5} />
              </View>
            </View>
            <PulseBox width={34} height={34} borderRadius={8} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  clubHeaderCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
  },
  clubTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerTexts: {
    flex: 1,
    gap: 8,
  },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },
  metricItem: { alignItems: "center" },
  metricDivider: { width: 1, height: 26 },
  segmentedControl: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 14,
    padding: 3,
    marginBottom: 14,
  },
  actionsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  atletasList: { gap: 10, paddingBottom: 20 },
  atletaCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  atletaInfo: { flex: 1, marginRight: 8 },
  tagsRow: { flexDirection: "row", gap: 6, marginTop: 4 },
});
