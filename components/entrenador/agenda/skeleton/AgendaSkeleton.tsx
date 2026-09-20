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

export default function AgendaSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* CABECERA HERO PRINCIPAL */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.heroTopRow}>
          <PulseBox width={130} height={18} borderRadius={6} />
          <PulseBox width={95} height={26} borderRadius={8} />
        </View>

        <PulseBox
          width="70%"
          height={20}
          borderRadius={6}
          style={{ marginTop: 8 }}
        />
        <PulseBox
          width="90%"
          height={12}
          borderRadius={4}
          style={{ marginTop: 6 }}
        />

        {/* MÉTRICAS RÁPIDAS DEL HERO */}
        <View style={[styles.heroStatsRow, { borderTopColor: colors.border }]}>
          <View style={styles.statItem}>
            <PulseBox width={28} height={16} borderRadius={4} />
            <PulseBox
              width={50}
              height={10}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
          <View
            style={[styles.statDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.statItem}>
            <PulseBox width={28} height={16} borderRadius={4} />
            <PulseBox
              width={65}
              height={10}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
          <View
            style={[styles.statDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.statItem}>
            <PulseBox width={28} height={16} borderRadius={4} />
            <PulseBox
              width={65}
              height={10}
              borderRadius={4}
              style={{ marginTop: 4 }}
            />
          </View>
        </View>
      </View>

      {/* CARRUSEL DE MESES */}
      <View style={styles.mesesRow}>
        {[1, 2, 3, 4, 5].map((i) => (
          <PulseBox key={i} width={64} height={36} borderRadius={20} />
        ))}
      </View>

      {/* ENCABEZADO DE SECCIÓN */}
      <View style={styles.sectionRow}>
        <PulseBox width={80} height={18} borderRadius={4} />
        <PulseBox width={70} height={14} borderRadius={4} />
      </View>

      {/* LISTA DE EVENTOS PULSANTES */}
      <View style={styles.eventsList}>
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              styles.eventCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {/* Boleta de fecha */}
            <PulseBox width={60} height={66} borderRadius={12} />

            {/* Información del evento */}
            <View style={styles.eventInfo}>
              <View style={styles.eventTopRow}>
                <PulseBox width={95} height={18} borderRadius={6} />
                <PulseBox width={45} height={18} borderRadius={6} />
              </View>
              <PulseBox
                width="85%"
                height={14}
                borderRadius={4}
                style={{ marginVertical: 6 }}
              />
              <PulseBox width="55%" height={11} borderRadius={4} />
            </View>

            {/* Icono flecha circular */}
            <PulseBox width={28} height={28} borderRadius={14} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  heroCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroStatsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  statItem: { alignItems: "center" },
  statDivider: { width: 1, height: 22 },
  mesesRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  eventsList: { gap: 10 },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  eventInfo: { flex: 1 },
  eventTopRow: { flexDirection: "row", gap: 6 },
});
