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

interface NutricionSkeletonProps {
  soloDashboard?: boolean;
}

export default function NutricionSkeleton({
  soloDashboard = false,
}: NutricionSkeletonProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* BOTONERA Y SELECTOR (SOLO CUANDO ES CARGA INICIAL COMPLETA) */}
      {!soloDashboard && (
        <>
          <View style={styles.headerBar}>
            <PulseBox width="18%" height={38} borderRadius={10} />
            <PulseBox width="18%" height={38} borderRadius={10} />
            <PulseBox width="18%" height={38} borderRadius={10} />
            <PulseBox width="28%" height={38} borderRadius={10} />
            <PulseBox width="14%" height={38} borderRadius={10} />
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <PulseBox width={120} height={11} borderRadius={4} />
              <PulseBox width={85} height={12} borderRadius={4} />
            </View>

            <View
              style={[
                styles.selectTriggerSkeleton,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View style={styles.rowAlign}>
                <PulseBox width={32} height={32} borderRadius={16} />
                <View style={{ flex: 1, gap: 4, marginLeft: 8 }}>
                  <PulseBox width="60%" height={14} borderRadius={4} />
                  <PulseBox width="35%" height={10} borderRadius={4} />
                </View>
              </View>
              <PulseBox width={18} height={18} borderRadius={9} />
            </View>
          </View>
        </>
      )}

      {/* PLAN ACTIVO Y METAS CALÓRICAS */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width={130} height={18} borderRadius={5} />
        <PulseBox
          width="70%"
          height={18}
          borderRadius={4}
          style={{ marginTop: 6 }}
        />
        <PulseBox
          width="50%"
          height={11}
          borderRadius={4}
          style={{ marginTop: 4 }}
        />

        {/* Calorías */}
        <PulseBox
          width={160}
          height={32}
          borderRadius={6}
          style={{ marginVertical: 10 }}
        />

        {/* Macronutrientes */}
        <View style={{ gap: 10 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ gap: 4 }}>
              <View style={styles.rowBetween}>
                <PulseBox width="35%" height={12} borderRadius={4} />
                <PulseBox width="25%" height={12} borderRadius={4} />
              </View>
              <PulseBox width="100%" height={6} borderRadius={3} />
            </View>
          ))}
        </View>
      </View>

      {/* EVOLUCIÓN FÍSICA / MEDIDAS */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <PulseBox width="45%" height={15} borderRadius={4} />
            <PulseBox width="60%" height={11} borderRadius={4} />
          </View>
          <PulseBox width={85} height={28} borderRadius={8} />
        </View>

        <View style={{ gap: 6, marginTop: 8 }}>
          {[1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.evalRowSkeleton,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <PulseBox width="45%" height={13} borderRadius={4} />
                <PulseBox width="70%" height={11} borderRadius={4} />
              </View>
              <PulseBox width={45} height={22} borderRadius={6} />
              <PulseBox width={26} height={26} borderRadius={6} />
            </View>
          ))}
        </View>
      </View>

      {/* SEMÁFORO SEMANAL DE ADHERENCIA */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width="60%" height={15} borderRadius={4} />
        <PulseBox
          width="45%"
          height={11}
          borderRadius={4}
          style={{ marginTop: 4, marginBottom: 8 }}
        />

        <View style={styles.rowBetween}>
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <View key={i} style={{ alignItems: "center", gap: 4 }}>
              <PulseBox width={20} height={10} borderRadius={3} />
              <PulseBox width={38} height={28} borderRadius={7} />
              <PulseBox width={22} height={9} borderRadius={3} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", gap: 10, paddingBottom: 20 },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  card: { padding: 14, borderRadius: 16, borderWidth: 1, gap: 6 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowAlign: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  selectTriggerSkeleton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
  evalRowSkeleton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
});
