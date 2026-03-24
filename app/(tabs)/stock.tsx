import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { COLORS, SIZES, BANDS, COLORS_MAP, COLORS_THEME } from "../../lib/constants";
import { getInventory, getPurchases, clearAll } from "../../lib/storage";
import { Card } from "../../components/Card";
import type { Inventory, Purchase } from "../../lib/types";

export default function StockScreen() {
  const [inventory, setInventory] = useState<Inventory>({});
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const [inv, ps] = await Promise.all([getInventory(), getPurchases()]);
    setInventory(inv);
    setPurchases([...ps].reverse());
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleClearAll = () => {
    Alert.alert(
      "清空所有数据",
      "将删除全部进货、销售记录和库存数据，此操作无法撤销！",
      [
        { text: "取消", style: "cancel" },
        {
          text: "确认清空",
          style: "destructive",
          onPress: async () => {
            await clearAll();
            await load();
          },
        },
      ]
    );
  };

  const stockColor = (qty: number) => {
    if (qty > 0) return COLORS_THEME.success;
    if (qty === 0) return COLORS_THEME.textTertiary;
    return COLORS_THEME.danger;
  };

  const stockBg = (qty: number) => {
    if (qty < 0) return COLORS_THEME.danger + "25";
    return "transparent";
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={COLORS_THEME.primary}
        />
      }
    >
      <Text style={styles.title}>🏪 库存</Text>

      {/* Inventory matrix per color */}
      {COLORS.map((color) => (
        <Card key={color} style={styles.matrixCard}>
          <View style={styles.matrixHeader}>
            <View style={[styles.colorDot, { backgroundColor: COLORS_MAP[color] }]} />
            <Text style={styles.colorName}>{color}</Text>
          </View>

          {/* Header row */}
          <View style={styles.tableRow}>
            <Text style={styles.tableCorner} />
            {BANDS.map((b) => (
              <Text key={b} style={styles.tableColHeader}>
                手环{b}
              </Text>
            ))}
          </View>

          {/* Size rows */}
          {SIZES.map((size) => (
            <View key={size} style={styles.tableRow}>
              <Text style={styles.tableRowHeader}>{size}</Text>
              {BANDS.map((band) => {
                const key = `${color}-${size}-${band}`;
                const qty = inventory[key] ?? 0;
                return (
                  <View
                    key={band}
                    style={[styles.cell, { backgroundColor: stockBg(qty) }]}
                  >
                    <Text style={[styles.cellText, { color: stockColor(qty) }]}>
                      {qty}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}
        </Card>
      ))}

      {/* Purchase history */}
      <Text style={styles.sectionTitle}>进货记录</Text>
      {purchases.length === 0 ? (
        <Text style={styles.emptyText}>暂无进货记录</Text>
      ) : (
        purchases.map((p) => (
          <View key={p.id} style={styles.purchaseRow}>
            <View style={styles.purchaseLeft}>
              <View
                style={[
                  styles.pColorDot,
                  { backgroundColor: COLORS_MAP[p.color] ?? "#888" },
                ]}
              />
              <View>
                <Text style={styles.purchaseSku}>
                  {p.color} · {p.size} · 手环{p.band}
                </Text>
                <Text style={styles.purchaseMeta}>
                  {p.date} · 汇率 {p.rate.toFixed(2)}
                </Text>
              </View>
            </View>
            <View style={styles.purchaseRight}>
              <Text style={styles.purchaseQty}>×{p.qty}</Text>
              <Text style={styles.purchaseCost}>${p.costUsd}/台</Text>
              <Text style={styles.purchaseCostCny}>
                ≈¥{Math.round(p.costUsd * p.qty * p.rate).toLocaleString("zh-CN")}
              </Text>
            </View>
          </View>
        ))
      )}

      {/* Clear all */}
      <TouchableOpacity
        style={styles.clearBtn}
        onPress={handleClearAll}
        activeOpacity={0.7}
      >
        <Text style={styles.clearBtnText}>🗑 清空所有数据</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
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
  matrixCard: { marginBottom: 12 },
  matrixHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  colorName: { color: COLORS_THEME.textPrimary, fontSize: 16, fontWeight: "600" },
  tableRow: { flexDirection: "row", marginBottom: 4 },
  tableCorner: { flex: 1 },
  tableColHeader: {
    flex: 1,
    color: COLORS_THEME.textSecondary,
    fontSize: 12,
    textAlign: "center",
    fontWeight: "600",
  },
  tableRowHeader: {
    flex: 1,
    color: COLORS_THEME.textSecondary,
    fontSize: 12,
    alignSelf: "center",
  },
  cell: {
    flex: 1,
    borderRadius: 8,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 2,
  },
  cellText: { fontSize: 16, fontWeight: "700" },
  sectionTitle: {
    color: COLORS_THEME.textPrimary,
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 4,
  },
  emptyText: { color: COLORS_THEME.textSecondary, fontSize: 14 },
  purchaseRow: {
    backgroundColor: COLORS_THEME.card,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  purchaseLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  pColorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  purchaseSku: { color: COLORS_THEME.textPrimary, fontSize: 14, fontWeight: "500" },
  purchaseMeta: { color: COLORS_THEME.textTertiary, fontSize: 12, marginTop: 2 },
  purchaseRight: { alignItems: "flex-end" },
  purchaseQty: {
    color: COLORS_THEME.primary,
    fontSize: 16,
    fontWeight: "700",
  },
  purchaseCost: { color: COLORS_THEME.textSecondary, fontSize: 12 },
  purchaseCostCny: { color: COLORS_THEME.textTertiary, fontSize: 12 },
  clearBtn: {
    marginTop: 24,
    backgroundColor: COLORS_THEME.danger + "22",
    borderWidth: 1,
    borderColor: COLORS_THEME.danger + "60",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  clearBtnText: {
    color: COLORS_THEME.danger,
    fontSize: 15,
    fontWeight: "600",
  },
});
