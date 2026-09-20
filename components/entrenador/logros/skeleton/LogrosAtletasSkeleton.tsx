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

export default function LogrosAtletasSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* FILA DEL ATLETA: AVATAR + DATOS + BADGE */}
          <View style={styles.atletaRow}>
            <PulseBox
              width={36}
              height={36}
              borderRadius={18}
              style={{ marginRight: 10 }}
            />
            <View style={styles.atletaMeta}>
              <PulseBox width="60%" height={14} borderRadius={4} />
              <PulseBox
                width="35%"
                height={10}
                borderRadius={3}
                style={{ marginTop: 5 }}
              />
            </View>
            <PulseBox width={65} height={20} borderRadius={6} />
          </View>

          {/* CUERPO DEL LOGRO */}
          <View style={styles.body}>
            <PulseBox
              width="80%"
              height={15}
              borderRadius={4}
              style={{ marginBottom: 6 }}
            />
            <View style={styles.metaRow}>
              <PulseBox width="35%" height={12} borderRadius={4} />
              <PulseBox width="30%" height={12} borderRadius={4} />
            </View>
            <PulseBox
              width="95%"
              height={11}
              borderRadius={4}
              style={{ marginTop: 6 }}
            />
          </View>

          {/* PIE DE TARJETA */}
          <View style={[styles.footerRow, { borderTopColor: colors.border }]}>
            <PulseBox width="45%" height={11} borderRadius={3} />
            <PulseBox width="25%" height={11} borderRadius={3} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    width: "100%",
  },
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  atletaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  atletaMeta: {
    flex: 1,
  },
  body: {
    marginVertical: 4,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
