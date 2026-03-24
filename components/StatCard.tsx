import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS_THEME } from "../lib/constants";

interface StatCardProps {
  emoji: string;
  title: string;
  value: string;
  sub?: string;
  valueColor?: string;
}

export function StatCard({ emoji, title, value, sub, valueColor }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.value, valueColor ? { color: valueColor } : undefined]}>
        {value}
      </Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS_THEME.card,
    borderRadius: 16,
    padding: 14,
    minHeight: 90,
    justifyContent: "space-between",
  },
  emoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  title: {
    color: COLORS_THEME.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    color: COLORS_THEME.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  sub: {
    color: COLORS_THEME.textTertiary,
    fontSize: 11,
    marginTop: 2,
  },
});
