import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  ViewStyle,
  DimensionValue,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 36;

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

export default function EntrenadorDashboardSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* 1. CARTA DE BIENVENIDA / PRESENTACIÓN TÉCNICA */}
      <View
        style={[
          styles.welcomeCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.welcomeInfo}>
          <PulseBox width={85} height={12} borderRadius={4} />
          <PulseBox
            width="75%"
            height={20}
            borderRadius={5}
            style={{ marginTop: 6 }}
          />
          <PulseBox
            width={110}
            height={22}
            borderRadius={6}
            style={{ marginTop: 8 }}
          />
        </View>
        <PulseBox width={56} height={56} borderRadius={28} />
      </View>

      {/* 2. HERO BANNER / ANUNCIO */}
      <View
        style={[
          styles.heroSkeleton,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width={100} height={20} borderRadius={20} />
        <PulseBox
          width="80%"
          height={22}
          borderRadius={6}
          style={{ marginVertical: 10 }}
        />
        <PulseBox width="95%" height={12} borderRadius={4} />
        <PulseBox
          width="85%"
          height={12}
          borderRadius={4}
          style={{ marginTop: 4 }}
        />
        <PulseBox
          width={160}
          height={38}
          borderRadius={12}
          style={{ marginTop: 16 }}
        />
      </View>

      {/* 3. RESUMEN NÓMINA BAJO CARGO */}
      <View
        style={[
          styles.singleMetricCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <PulseBox width={44} height={44} borderRadius={22} />
        <View style={{ flex: 1, gap: 4 }}>
          <PulseBox width="60%" height={11} borderRadius={3} />
          <PulseBox width="45%" height={16} borderRadius={4} />
        </View>
        <PulseBox width={16} height={16} borderRadius={8} />
      </View>

      {/* 4. CARTA DE EVENTO ACTIVO O PRÓXIMO EN AGENDA */}
      <View
        style={[
          styles.agendaEventCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.agendaHeaderRow}>
          <PulseBox width={160} height={20} borderRadius={12} />
          <PulseBox width={80} height={14} borderRadius={4} />
        </View>
        <PulseBox
          width="75%"
          height={18}
          borderRadius={4}
          style={{ marginVertical: 6 }}
        />
        <View style={styles.eventMetaRow}>
          <PulseBox width="40%" height={12} borderRadius={4} />
          <PulseBox width="40%" height={12} borderRadius={4} />
        </View>
        <PulseBox
          width="95%"
          height={11}
          borderRadius={4}
          style={{ marginTop: 4 }}
        />
        <PulseBox
          width="100%"
          height={40}
          borderRadius={12}
          style={{ marginTop: 10 }}
        />
      </View>

      {/* 5. ACCIONES DE CAMPO */}
      <PulseBox
        width={140}
        height={16}
        borderRadius={4}
        style={{ marginTop: 4 }}
      />
      <View style={styles.actionsContainer}>
        <View
          style={[
            styles.actionButtonPrimary,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <PulseBox
            width={38}
            height={38}
            borderRadius={19}
            style={{ marginRight: 12 }}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <PulseBox width="70%" height={15} borderRadius={4} />
            <PulseBox width="90%" height={11} borderRadius={3} />
          </View>
        </View>

        <View
          style={[
            styles.actionCardSecondary,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <PulseBox width={30} height={30} borderRadius={8} />
          <PulseBox
            width={70}
            height={14}
            borderRadius={4}
            style={{ marginTop: 8 }}
          />
          <PulseBox
            width={100}
            height={11}
            borderRadius={3}
            style={{ marginTop: 4 }}
          />
        </View>
      </View>

      {/* 6. ATLETAS RECIENTES */}
      <View style={styles.sectionHeaderRow}>
        <PulseBox width={180} height={15} borderRadius={4} />
        <PulseBox width={60} height={13} borderRadius={4} />
      </View>

      <View style={styles.atletasRow}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.atletaMiniCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <PulseBox width={44} height={44} borderRadius={22} />
            <PulseBox
              width="75%"
              height={12}
              borderRadius={3}
              style={{ marginTop: 6 }}
            />
            <PulseBox
              width="50%"
              height={10}
              borderRadius={3}
              style={{ marginTop: 2 }}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    paddingBottom: 95,
    gap: 14,
  },
  welcomeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  welcomeInfo: {
    flex: 1,
  },
  heroSkeleton: {
    width: CARD_WIDTH,
    padding: 22,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  singleMetricCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  agendaEventCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
  },
  agendaHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  eventMetaRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionsContainer: {
    gap: 10,
  },
  actionButtonPrimary: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionCardSecondary: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  atletasRow: {
    flexDirection: "row",
    gap: 10,
  },
  atletaMiniCard: {
    width: 95,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
});
