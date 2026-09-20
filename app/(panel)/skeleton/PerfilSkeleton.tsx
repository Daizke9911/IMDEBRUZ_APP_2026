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

export default function PerfilSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* 1. CABECERA: FOTO CIRCULAR + NOMBRES + ROL */}
      <View
        style={[
          styles.headerCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox
          width={68}
          height={68}
          borderRadius={34}
          style={{ marginRight: 14 }}
        />
        <View style={styles.headerInfo}>
          <PulseBox width="70%" height={18} borderRadius={4} />
          <PulseBox
            width="45%"
            height={12}
            borderRadius={4}
            style={{ marginVertical: 6 }}
          />
          <PulseBox width={85} height={20} borderRadius={6} />
        </View>
      </View>

      {/* 2. SECCIÓN 1: INFORMACIÓN PERSONAL */}
      <PulseBox
        width={150}
        height={13}
        borderRadius={4}
        style={styles.sectionTitle}
      />
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <View
            key={i}
            style={[
              styles.infoRow,
              { borderBottomColor: colors.border },
              i === 5 && { borderBottomWidth: 0 },
            ]}
          >
            <PulseBox
              width={28}
              height={28}
              borderRadius={8}
              style={{ marginRight: 10 }}
            />
            <View style={{ flex: 1, gap: 4 }}>
              <PulseBox width="35%" height={11} borderRadius={3} />
              <PulseBox width="60%" height={13} borderRadius={3} />
            </View>
          </View>
        ))}
      </View>

      {/* 3. SECCIÓN 2: FICHA DEPORTIVA / TÉCNICA */}
      <PulseBox
        width={130}
        height={13}
        borderRadius={4}
        style={styles.sectionTitle}
      />
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              styles.infoRow,
              { borderBottomColor: colors.border },
              i === 3 && { borderBottomWidth: 0 },
            ]}
          >
            <PulseBox
              width={28}
              height={28}
              borderRadius={8}
              style={{ marginRight: 10 }}
            />
            <View style={{ flex: 1, gap: 4 }}>
              <PulseBox width="40%" height={11} borderRadius={3} />
              <PulseBox width="70%" height={13} borderRadius={3} />
            </View>
          </View>
        ))}
      </View>

      {/* 4. BOTÓN INFERIOR DE ACCIÓN */}
      <PulseBox
        width="100%"
        height={48}
        borderRadius={12}
        style={{ marginTop: 6 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  headerInfo: {
    flex: 1,
  },
  sectionTitle: {
    marginBottom: 10,
    marginTop: 6,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
});
