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

export default function EstadisticasAgendaSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* CABECERA DE DISCIPLINA */}
      <View
        style={[
          styles.headerCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.headerTopRow}>
          <PulseBox width={110} height={22} borderRadius={8} />
          <PulseBox width={70} height={14} borderRadius={4} />
        </View>
        <PulseBox
          width="65%"
          height={20}
          borderRadius={6}
          style={{ marginTop: 6 }}
        />
        <PulseBox
          width="90%"
          height={12}
          borderRadius={4}
          style={{ marginTop: 6 }}
        />
      </View>

      {/* CUADRÍCULA DE KPIS (2x2) */}
      <View style={styles.kpiGrid}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.kpiCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.kpiTop}>
              <PulseBox width={34} height={34} borderRadius={17} />
              <PulseBox width={45} height={22} borderRadius={6} />
            </View>
            <PulseBox
              width="70%"
              height={14}
              borderRadius={4}
              style={{ marginTop: 8 }}
            />
            <PulseBox
              width="90%"
              height={10}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
        ))}
      </View>

      {/* TENDENCIA MENSUAL (BARRAS) */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="55%" height={16} borderRadius={4} />
        <PulseBox
          width="35%"
          height={11}
          borderRadius={4}
          style={{ marginTop: 4, marginBottom: 14 }}
        />

        <View style={styles.barsRow}>
          {[40, 75, 55, 90, 60, 85].map((h, idx) => (
            <View key={idx} style={styles.barCol}>
              <PulseBox width={20} height={10} borderRadius={3} />
              <View
                style={[styles.barTrack, { backgroundColor: colors.inputBg }]}
              >
                <PulseBox width="100%" height={`${h}%`} borderRadius={7} />
              </View>
              <PulseBox width={24} height={11} borderRadius={3} />
            </View>
          ))}
        </View>
      </View>

      {/* RANKING DE CONSTANCIA */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="50%" height={16} borderRadius={4} />
        <PulseBox
          width="70%"
          height={11}
          borderRadius={4}
          style={{ marginTop: 4, marginBottom: 12 }}
        />

        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[styles.rankingRow, { borderBottomColor: colors.border }]}
          >
            <PulseBox width={26} height={26} borderRadius={13} />
            <PulseBox width={36} height={36} borderRadius={18} />
            <View style={{ flex: 1, gap: 4 }}>
              <PulseBox width="60%" height={13} borderRadius={4} />
              <PulseBox width="40%" height={10} borderRadius={4} />
            </View>
            <PulseBox width={36} height={18} borderRadius={6} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: 14, paddingBottom: 20 },
  headerCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  kpiCard: {
    width: "48.5%",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  kpiTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  barsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    paddingVertical: 6,
  },
  barCol: {
    alignItems: "center",
    gap: 6,
  },
  barTrack: {
    width: 14,
    height: 80,
    borderRadius: 7,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  rankingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
});
