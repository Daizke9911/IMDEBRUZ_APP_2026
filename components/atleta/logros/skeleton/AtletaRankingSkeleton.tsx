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

export function PulseBox({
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

interface Props {
  soloTarjetas?: boolean;
}

export default function AtletaRankingSkeleton({ soloTarjetas = false }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {!soloTarjetas && (
        <>
          {/* TÍTULO */}
          <PulseBox
            width={190}
            height={22}
            borderRadius={6}
            style={{ marginBottom: 14 }}
          />

          {/* SELECTOR DE AÑOS */}
          <View style={styles.aniosRow}>
            <PulseBox width={75} height={28} borderRadius={20} />
            <PulseBox width={55} height={28} borderRadius={20} />
            <PulseBox width={55} height={28} borderRadius={20} />
            <PulseBox width={55} height={28} borderRadius={20} />
          </View>

          {/* PESTAÑAS DE ÁMBITO */}
          <View style={[styles.tabsRow, { borderBottomColor: colors.border }]}>
            <PulseBox width={95} height={18} borderRadius={4} />
            <PulseBox width={110} height={18} borderRadius={4} />
            <PulseBox width={70} height={18} borderRadius={4} />
          </View>
        </>
      )}

      {/* LISTADO DE TARJETAS DE CLASIFICACIÓN */}
      <View style={styles.cardsList}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View
            key={i}
            style={[
              styles.rankCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {/* Medalla o posición */}
            <PulseBox width={26} height={26} borderRadius={13} />

            {/* Avatar */}
            <PulseBox
              width={36}
              height={36}
              borderRadius={18}
              style={{ marginHorizontal: 10 }}
            />

            {/* Datos del atleta */}
            <View style={styles.infoCol}>
              <PulseBox width="65%" height={14} borderRadius={4} />
              <PulseBox
                width="40%"
                height={10}
                borderRadius={4}
                style={{ marginTop: 6 }}
              />
            </View>

            {/* Puntos */}
            <View style={styles.puntosCol}>
              <PulseBox width={34} height={18} borderRadius={4} />
              <PulseBox
                width={18}
                height={10}
                borderRadius={3}
                style={{ marginTop: 4 }}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  aniosRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  tabsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 10,
    borderBottomWidth: 1,
    marginBottom: 14,
  },
  cardsList: {
    gap: 8,
  },
  rankCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  infoCol: {
    flex: 1,
  },
  puntosCol: {
    alignItems: "flex-end",
    minWidth: 46,
  },
});