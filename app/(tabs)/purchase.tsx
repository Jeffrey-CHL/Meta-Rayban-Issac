import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { COLORS, SIZES, BANDS, DEFAULT_COST_USD, COLORS_THEME, SKU_KEY } from "../../lib/constants";
import { fetchUsdToCny } from "../../lib/exchangeRate";
import { savePurchase, addInventory } from "../../lib/storage";
import { ColorChip } from "../../components/ColorChip";
import { ChipGroup } from "../../components/ChipGroup";
import { Input } from "../../components/Input";
import { Card } from "../../components/Card";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function PurchaseScreen() {
  const [color, setColor] = useState<"黑色" | "沙色">("黑色");
  const [size, setSize] = useState<"Standard" | "Large">("Standard");
  const [band, setBand] = useState<"1" | "2" | "3">("1");
  const [qty, setQty] = useState("1");
  const [costUsd, setCostUsd] = useState(String(DEFAULT_COST_USD));
  const [date, setDate] = useState(today());
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsdToCny()
      .then(setRate)
      .catch(() => {});
  }, []);

  const totalUsd = (Number(qty) || 0) * (Number(costUsd) || 0);
  const totalCny = rate ? totalUsd * rate : null;

  const handleSubmit = async () => {
    const qtyNum = Number(qty);
    const costNum = Number(costUsd);
    if (!qtyNum || qtyNum <= 0) return Alert.alert("请输入有效数量");
    if (!costNum || costNum <= 0) return Alert.alert("请输入有效单价");
    if (!rate) return Alert.alert("汇率未加载，请检查网络后重试");

    setLoading(true);
    try {
      const purchase = {
        id: Date.now(),
        color,
        size,
        band,
        qty: qtyNum,
        costUsd: costNum,
        date,
        rate,
      };
      await savePurchase(purchase);
      await addInventory(SKU_KEY(color, size, band), qtyNum);
      Alert.alert("进货成功", `已添加 ${color} ${size} 手环${band} × ${qtyNum} 台`, [
        {
          text: "继续进货",
          onPress: () => {
            setQty("1");
            setDate(today());
          },
        },
      ]);
    } catch (e) {
      Alert.alert("保存失败", String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>📦 进货</Text>

        <Card style={styles.card}>
          {/* Color */}
          <Text style={styles.fieldLabel}>颜色</Text>
          <ColorChip
            options={COLORS}
            value={color}
            onChange={(v) => setColor(v as "黑色" | "沙色")}
          />

          {/* Size */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>眼镜尺寸</Text>
          <ChipGroup
            options={SIZES}
            value={size}
            onChange={(v) => setSize(v as "Standard" | "Large")}
          />

          {/* Band */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>手环尺寸</Text>
          <ChipGroup
            options={BANDS}
            value={band}
            onChange={(v) => setBand(v as "1" | "2" | "3")}
          />
        </Card>

        <Card style={styles.card}>
          <Input
            label="数量"
            value={qty}
            onChangeText={setQty}
            keyboardType="number-pad"
            placeholder="1"
          />
          <Input
            label="单价 (USD)"
            value={costUsd}
            onChangeText={setCostUsd}
            keyboardType="decimal-pad"
            placeholder="874"
          />
          <Input
            label="日期"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
          />
        </Card>

        {/* Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>合计</Text>
            <Text style={styles.summaryValue}>
              ${totalUsd.toFixed(2)}
              {totalCny ? ` ≈ ¥${Math.round(totalCny).toLocaleString("zh-CN")}` : ""}
            </Text>
          </View>
          <Text style={styles.summaryRate}>
            当前汇率：{rate ? `1 USD = ${rate.toFixed(2)} CNY` : "加载中..."}
          </Text>
        </Card>

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.submitBtnText}>{loading ? "保存中..." : "确认进货"}</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS_THEME.bg },
  content: { padding: 16 },
  title: {
    color: COLORS_THEME.textPrimary,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  card: { marginBottom: 12 },
  fieldLabel: {
    color: COLORS_THEME.textSecondary,
    fontSize: 13,
    marginBottom: 8,
  },
  summaryCard: {
    marginBottom: 16,
    backgroundColor: COLORS_THEME.primary + "15",
    borderWidth: 1,
    borderColor: COLORS_THEME.primary + "40",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  summaryLabel: { color: COLORS_THEME.textSecondary, fontSize: 14 },
  summaryValue: {
    color: COLORS_THEME.primary,
    fontSize: 20,
    fontWeight: "700",
  },
  summaryRate: { color: COLORS_THEME.textTertiary, fontSize: 12 },
  submitBtn: {
    backgroundColor: COLORS_THEME.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
  },
});
