import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { COLORS_THEME } from "../lib/constants";

interface ChipGroupProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  accentColor?: string;
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  accentColor = COLORS_THEME.primary,
}: ChipGroupProps<T>) {
  return (
    <View style={styles.row}>
      {options.map((opt) => {
        const selected = opt === value;
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onChange(opt)}
            style={[
              styles.chip,
              selected && {
                borderColor: accentColor,
                backgroundColor: accentColor + "22",
              },
            ]}
            activeOpacity={0.7}
          >
            <Text style={[styles.label, selected && { color: accentColor }]}>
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
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS_THEME.separator,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: COLORS_THEME.input,
  },
  label: {
    color: COLORS_THEME.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
});
