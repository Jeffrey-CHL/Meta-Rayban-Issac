import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { COLORS_MAP, COLORS_THEME } from "../lib/constants";

interface ColorChipProps {
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}

export function ColorChip({ options, value, onChange }: ColorChipProps) {
  return (
    <View style={styles.row}>
      {options.map((opt) => {
        const selected = opt === value;
        const dotColor = COLORS_MAP[opt] ?? "#888";
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onChange(opt)}
            style={[
              styles.chip,
              selected && {
                borderColor: dotColor,
                backgroundColor: dotColor + "22",
              },
            ]}
            activeOpacity={0.7}
          >
            <View style={[styles.dot, { backgroundColor: dotColor }]} />
            <Text style={[styles.label, selected && { color: COLORS_THEME.textPrimary }]}>
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS_THEME.separator,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: COLORS_THEME.input,
    gap: 6,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  label: {
    color: COLORS_THEME.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
});
