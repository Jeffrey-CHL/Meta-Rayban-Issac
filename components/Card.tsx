import React from "react";
import { View, ViewStyle, StyleSheet } from "react-native";
import { COLORS_THEME } from "../lib/constants";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Card({ children, style }: CardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS_THEME.card,
    borderRadius: 16,
    padding: 16,
  },
});
