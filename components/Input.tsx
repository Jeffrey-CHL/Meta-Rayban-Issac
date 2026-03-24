import React from "react";
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  StyleSheet,
} from "react-native";
import { COLORS_THEME } from "../lib/constants";

interface InputProps extends TextInputProps {
  label: string;
  hint?: string;
}

export function Input({ label, hint, style, ...props }: InputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={COLORS_THEME.textTertiary}
        selectionColor={COLORS_THEME.primary}
        {...props}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    color: COLORS_THEME.textSecondary,
    fontSize: 13,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS_THEME.input,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS_THEME.textPrimary,
    fontSize: 16,
  },
  hint: {
    color: COLORS_THEME.textTertiary,
    fontSize: 11,
    marginTop: 4,
  },
});
