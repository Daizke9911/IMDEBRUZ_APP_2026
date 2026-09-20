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

export default function AtletaDetalleSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* TARJETA DE PERFIL CABECERA */}
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.inputBg, borderColor: colors.border },
        ]}
      >
        <PulseBox width={64} height={64} borderRadius={32} />
        <View style={styles.profileInfo}>
          <PulseBox width="70%" height={17} borderRadius={4} />
          <PulseBox
            width="45%"
            height={12}
            borderRadius={4}
            style={{ marginVertical: 6 }}
          />
          <View style={styles.tagsRow}>
            <PulseBox width={85} height={20} borderRadius={6} />
            <PulseBox width={60} height={20} borderRadius={6} />
          </View>
        </View>
      </View>

      {/* 1. SECCIÓN DATOS PERSONALES */}
      <View
        style={[
          styles.sectionBox,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox
          width="60%"
          height={15}
          borderRadius={4}
          style={{ marginBottom: 12 }}
        />
        <View style={styles.grid2}>
          <View style={styles.fieldCol}>
            <PulseBox width="50%" height={11} borderRadius={3} />
            <PulseBox
              width="85%"
              height={13}
              borderRadius={3}
              style={{ marginTop: 4 }}
            />
          </View>
          <View style={styles.fieldCol}>
            <PulseBox width="50%" height={11} borderRadius={3} />
            <PulseBox
              width="75%"
              height={13}
              borderRadius={3}
              style={{ marginTop: 4 }}
            />
          </View>
          <View style={[styles.fieldCol, { marginTop: 10 }]}>
            <PulseBox width="50%" height={11} borderRadius={3} />
            <PulseBox
              width="80%"
              height={13}
              borderRadius={3}
              style={{ marginTop: 4 }}
            />
          </View>
          <View style={[styles.fieldCol, { marginTop: 10 }]}>
            <PulseBox width="50%" height={11} borderRadius={3} />
            <PulseBox
              width="90%"
              height={13}
              borderRadius={3}
              style={{ marginTop: 4 }}
            />
          </View>
          <View style={{ width: "100%", marginTop: 10 }}>
            <PulseBox width="35%" height={11} borderRadius={3} />
            <PulseBox
              width="95%"
              height={13}
              borderRadius={3}
              style={{ marginTop: 4 }}
            />
          </View>
        </View>
      </View>

      {/* 2. SECCIÓN ACADÉMICA */}
      <View
        style={[
          styles.sectionBox,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox
          width="55%"
          height={15}
          borderRadius={4}
          style={{ marginBottom: 12 }}
        />
        <View style={{ width: "100%", marginBottom: 10 }}>
          <PulseBox width="40%" height={11} borderRadius={3} />
          <PulseBox
            width="80%"
            height={13}
            borderRadius={3}
            style={{ marginTop: 4 }}
          />
        </View>
        <View style={styles.grid2}>
          <View style={styles.fieldCol}>
            <PulseBox width="55%" height={11} borderRadius={3} />
            <PulseBox
              width="70%"
              height={13}
              borderRadius={3}
              style={{ marginTop: 4 }}
            />
          </View>
          <View style={styles.fieldCol}>
            <PulseBox width="55%" height={11} borderRadius={3} />
            <PulseBox
              width="60%"
              height={13}
              borderRadius={3}
              style={{ marginTop: 4 }}
            />
          </View>
        </View>
      </View>

      {/* 3. MORFOLOGÍA Y TALLAS */}
      <View
        style={[
          styles.sectionBox,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox
          width="50%"
          height={15}
          borderRadius={4}
          style={{ marginBottom: 12 }}
        />
        <View style={styles.grid3}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <View key={i} style={styles.tallaItem}>
              <PulseBox width="60%" height={11} borderRadius={3} />
              <PulseBox
                width="75%"
                height={13}
                borderRadius={3}
                style={{ marginTop: 4 }}
              />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
    width: "100%",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  profileInfo: { flex: 1 },
  tagsRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  sectionBox: { padding: 14, borderRadius: 14, borderWidth: 1 },
  grid2: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  fieldCol: { width: "48%" },
  grid3: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  tallaItem: { width: "30%" },
});
