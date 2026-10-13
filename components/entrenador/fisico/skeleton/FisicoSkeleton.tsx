import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet } from "react-native";
import { useTheme } from "@/context/ThemeContext";

export default function FisicoSkeleton() {
  const { isDark } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [pulseAnim]);

  const shimmerColor = isDark ? "#334155" : "#e2e8f0";

  return (
    <View style={styles.container}>
      {/* Selector Atleta */}
      <Animated.View
        style={[
          styles.athleteSelector,
          { backgroundColor: shimmerColor, opacity: pulseAnim },
        ]}
      />

      {/* Section Title */}
      <Animated.View
        style={[
          styles.sectionTitle,
          { backgroundColor: shimmerColor, opacity: pulseAnim },
        ]}
      />

      {/* Cards */}
      {[1, 2].map((key) => (
        <View key={key} style={[styles.card, { borderColor: shimmerColor }]}>
          <View style={styles.topRow}>
            <Animated.View
              style={[
                styles.badge,
                { backgroundColor: shimmerColor, opacity: pulseAnim },
              ]}
            />
            <Animated.View
              style={[
                styles.title,
                { backgroundColor: shimmerColor, opacity: pulseAnim },
              ]}
            />
          </View>

          <View style={styles.secondRow}>
            <Animated.View
              style={[
                styles.pill,
                { backgroundColor: shimmerColor, opacity: pulseAnim },
              ]}
            />
            <Animated.View
              style={[
                styles.pill,
                { backgroundColor: shimmerColor, opacity: pulseAnim },
              ]}
            />
          </View>

          <Animated.View
            style={[
              styles.textBlock,
              { backgroundColor: shimmerColor, opacity: pulseAnim },
            ]}
          />

          <View style={styles.actionRow}>
            <Animated.View
              style={[
                styles.actionBtn,
                { backgroundColor: shimmerColor, opacity: pulseAnim },
              ]}
            />
            <Animated.View
              style={[
                styles.actionBtn,
                { backgroundColor: shimmerColor, opacity: pulseAnim },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
  },
  athleteSelector: {
    height: 52,
    width: "100%",
    borderRadius: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    height: 18,
    width: 140,
    borderRadius: 4,
    marginBottom: 4,
  },
  card: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  badge: {
    height: 22,
    width: 80,
    borderRadius: 6,
  },
  title: {
    height: 16,
    flex: 1,
    borderRadius: 4,
  },
  secondRow: {
    flexDirection: "row",
    gap: 8,
  },
  pill: {
    height: 14,
    width: 90,
    borderRadius: 4,
  },
  textBlock: {
    height: 12,
    width: "70%",
    borderRadius: 4,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  actionBtn: {
    height: 32,
    width: 32,
    borderRadius: 8,
  },
});
