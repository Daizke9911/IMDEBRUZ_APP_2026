import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Animated,
  ScrollView,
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

export default function TomarAsistenciaSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. META CARD (DISCIPLINA Y CONTADOR DE EXTERNOS) */}
        <View
          style={[
            styles.metaCard,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.metaRow}>
            <PulseBox width={70} height={12} borderRadius={4} />
            <PulseBox width={100} height={14} borderRadius={4} />
          </View>

          <View
            style={[
              styles.counterRow,
              { borderTopColor: colors.border + "30" },
            ]}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <PulseBox width={130} height={14} borderRadius={4} />
              <PulseBox width={180} height={11} borderRadius={3} />
            </View>
            <View style={styles.counterControls}>
              <PulseBox width={32} height={32} borderRadius={8} />
              <PulseBox width={44} height={32} borderRadius={8} />
              <PulseBox width={32} height={32} borderRadius={8} />
            </View>
          </View>
        </View>

        {/* 2. BARRA DE ACCIÓN RÁPIDA (TÍTULO NÓMINA Y BOTONES) */}
        <View style={styles.quickBar}>
          <PulseBox width={130} height={16} borderRadius={4} />
          <View style={{ flexDirection: "row", gap: 6 }}>
            <PulseBox width={95} height={26} borderRadius={8} />
            <PulseBox width={100} height={26} borderRadius={8} />
          </View>
        </View>

        {/* 3. LISTADO DE ATLETAS (CARDS PULSANTES) */}
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.atletaCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {/* AVATAR + NOMBRE + CÉDULA */}
            <View style={styles.atletaInfoRow}>
              <PulseBox width={38} height={38} borderRadius={19} />
              <View style={{ flex: 1, marginLeft: 10, gap: 5 }}>
                <PulseBox width="60%" height={14} borderRadius={4} />
                <PulseBox width="35%" height={11} borderRadius={3} />
              </View>
            </View>

            {/* SELECTOR SEGMENTADO (PRESENTE / AUSENTE / JUSTIFICADO) */}
            <View
              style={[
                styles.segmentedContainer,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                },
              ]}
            >
              <PulseBox width="31%" height={28} borderRadius={8} />
              <PulseBox width="31%" height={28} borderRadius={8} />
              <PulseBox width="31%" height={28} borderRadius={8} />
            </View>
          </View>
        ))}
      </ScrollView>

      {/* 4. FOOTER BOTÓN DE GUARDADO */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <PulseBox width="100%" height={46} borderRadius={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  metaCard: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
    gap: 10,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 10,
  },
  counterControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  quickBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  atletaCard: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  atletaInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  segmentedContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
  },
  footer: {
    padding: 14,
    borderTopWidth: 1,
  },
});
