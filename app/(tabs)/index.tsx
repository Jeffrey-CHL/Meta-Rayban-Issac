import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { COLORS_THEME, COLORS_MAP } from "../../lib/constants";
import { getPurchases, getSales, updateSale } from "../../lib/storage";
import { fetchUsdToCny } from "../../lib/exchangeRate";
import { StatCard } from "../../components/StatCard";
import { Card } from "../../components/Card";
import { Badge } from "../../components/Badge";
import type { Purchase, Sale } from "../../lib/types";

function fmt(n: number) {
  return "¥" + Math.round(n).toLocaleString("zh-CN");
}

export default function DashboardScreen() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [rate, setRate] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const [p, s] = await Promise.all([getPurchases(), getSales()]);
    setPurchases(p);
    setSales(s);
  };

  const loadRate = async () => {
    try {
      const r = await fetchUsdToCny();
      setRate(r);
    } catch {}
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  useEffect(() => {
    loadRate();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([load(), loadRate()]);
    setRefreshing(false);
  };

  const confirmPayment = async (sale: Sale) => {
    const updated = { ...sale, paid: true };
    await updateSale(updated);
    await load();
  };

  // --- Calculations ---
  const totalPurchaseCostRmb = purchases.reduce(
    (acc, p) => acc + p.costUsd * p.qty * p.rate,
    0
  );
  const totalPurchaseQty = purchases.reduce((acc, p) => acc + p.qty, 0);
  const totalSaleRevenue = sales.reduce((acc, s) => acc + s.priceRmb, 0);
  const totalSaleQty = sales.length;
  const totalSellerShipping = sales.reduce(
    (acc, s) =>
      acc + (s.needShipping && s.shippingPayer === "卖家承担" ? s.shippingRmb : 0),
    0
  );
  const totalShipping = sales.reduce(
    (acc, s) => acc + (s.needShipping ? s.shippingRmb : 0),
    0
  );
  const totalMyTax = sales.reduce(
    (acc, s) =>
      acc + (s.needTax && s.taxPayer === "我包税" ? s.taxRmb : 0),
    0
  );
  const totalTax = sales.reduce(
    (acc, s) => acc + (s.needTax ? s.taxRmb : 0),
    0
  );
  const totalCost = totalPurchaseCostRmb + totalSellerShipping + totalMyTax;
  const netProfit = totalSaleRevenue - totalCost;
  const avgProfit = totalSaleQty > 0 ? netProfit / totalSaleQty : 0;

  // Inventory from purchases and sales
  const inventory: Record<string, number> = {};
  purchases.forEach((p) => {
    const key = `${p.color}-${p.size}-${p.band}`;
    inventory[key] = (inventory[key] ?? 0) + p.qty;
  });
  sales.forEach((s) => {
    const key = `${s.color}-${s.size}-${s.band}`;
    inventory[key] = (inventory[key] ?? 0) - 1;
  });
  const totalInventory = Object.values(inventory).reduce((a, b) => a + b, 0);

  const unpaidSales = sales.filter((s) => !s.paid);
  const negativeSkus = Object.entries(inventory).filter(([, v]) => v < 0);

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
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.appTitle}>代购记账本</Text>
        <TouchableOpacity onPress={loadRate} style={styles.rateBtn}>
          <Text style={styles.rateText}>
            {rate ? `1 USD = ${rate.toFixed(2)} CNY` : "加载汇率..."}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Net profit hero card */}
      <Card style={styles.heroCard}>
        <Text style={styles.heroLabel}>净利润</Text>
        <Text
          style={[
            styles.heroValue,
            { color: netProfit >= 0 ? COLORS_THEME.success : COLORS_THEME.danger },
          ]}
        >
          {fmt(netProfit)}
        </Text>
        <Text style={styles.heroSub}>
          均利/台 {fmt(avgProfit)} · 汇率 {rate ? rate.toFixed(2) : "--"}
        </Text>
      </Card>

      {/* Stat grid */}
      <View style={styles.grid}>
        <View style={styles.row}>
          <StatCard
            emoji="📦"
            title="总进货"
            value={`${totalPurchaseQty} 台`}
            sub={`货款 ${fmt(totalPurchaseCostRmb)}`}
          />
          <View style={styles.gap} />
          <StatCard
            emoji="💰"
            title="总销售"
            value={`${totalSaleQty} 台`}
            sub={`收入 ${fmt(totalSaleRevenue)}`}
          />
        </View>
        <View style={styles.row}>
          <StatCard
            emoji="🏪"
            title="库存"
            value={`${totalInventory} 台`}
            valueColor={totalInventory < 0 ? COLORS_THEME.danger : undefined}
          />
          <View style={styles.gap} />
          <StatCard
            emoji="🚚"
            title="运费(卖家)"
            value={fmt(totalSellerShipping)}
            sub={`总运费 ${fmt(totalShipping)}`}
          />
        </View>
        <View style={styles.row}>
          <StatCard
            emoji="🧾"
            title="税金(包税)"
            value={fmt(totalMyTax)}
            valueColor={COLORS_THEME.purple}
            sub={`总税金 ${fmt(totalTax)}`}
          />
          <View style={styles.gap} />
          <StatCard
            emoji="💸"
            title="总成本"
            value={fmt(totalCost)}
            valueColor={COLORS_THEME.danger}
            sub="货款+运费+税金"
          />
        </View>
      </View>

      {/* Unpaid orders */}
      {unpaidSales.length > 0 && (
        <View style={styles.section}>
          <View style={[styles.sectionBorder, { borderLeftColor: COLORS_THEME.warning }]}>
            <Text style={styles.sectionTitle}>⏳ 待收款 ({unpaidSales.length})</Text>
            {unpaidSales.map((s) => (
              <View key={s.id} style={styles.unpaidRow}>
                <View style={styles.unpaidLeft}>
                  <View
                    style={[
                      styles.colorDot,
                      { backgroundColor: COLORS_MAP[s.color] ?? "#888" },
                    ]}
                  />
                  <View>
                    <Text style={styles.unpaidBuyer}>{s.buyer || "未知买家"}</Text>
                    <Text style={styles.unpaidSku}>
                      {s.color} · {s.size} · 手环{s.band}
                    </Text>
                  </View>
                </View>
                <View style={styles.unpaidRight}>
                  <Text style={styles.unpaidPrice}>¥{s.priceRmb}</Text>
                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={() => {
                      Alert.alert("确认收款", `确认 ${s.buyer || "该订单"} 已付款？`, [
                        { text: "取消", style: "cancel" },
                        {
                          text: "确认",
                          onPress: () => confirmPayment(s),
                        },
                      ]);
                    }}
                  >
                    <Text style={styles.confirmBtnText}>确认收款</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Restock alert */}
      {negativeSkus.length > 0 && (
        <View style={styles.section}>
          <View style={[styles.sectionBorder, { borderLeftColor: COLORS_THEME.danger }]}>
            <Text style={styles.sectionTitle}>🚨 补货预警 ({negativeSkus.length})</Text>
            {negativeSkus.map(([key, qty]) => (
              <View key={key} style={styles.restockRow}>
                <Text style={styles.restockSku}>{key.replace(/-/g, " · 手环").replace(" · 手环", " · ").replace(/(.+) · (.+) · (.+)/, "$1 $2 · 手环$3")}</Text>
                <Text style={styles.restockQty}>需补 {Math.abs(qty)} 台</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS_THEME.bg },
  content: { padding: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  appTitle: {
    color: COLORS_THEME.textPrimary,
    fontSize: 22,
    fontWeight: "700",
  },
  rateBtn: {
    backgroundColor: COLORS_THEME.input,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  rateText: {
    color: COLORS_THEME.primary,
    fontSize: 13,
  },
  heroCard: {
    marginBottom: 12,
    alignItems: "center",
    paddingVertical: 24,
  },
  heroLabel: {
    color: COLORS_THEME.textSecondary,
    fontSize: 14,
    marginBottom: 8,
  },
  heroValue: {
    fontSize: 42,
    fontWeight: "800",
    letterSpacing: -1,
  },
  heroSub: {
    color: COLORS_THEME.textTertiary,
    fontSize: 13,
    marginTop: 6,
  },
  grid: { gap: 8, marginBottom: 16 },
  row: { flexDirection: "row" },
  gap: { width: 8 },
  section: { marginBottom: 12 },
  sectionBorder: {
    borderLeftWidth: 3,
    paddingLeft: 12,
    backgroundColor: COLORS_THEME.card,
    borderRadius: 12,
    padding: 14,
    paddingLeft: 14,
  },
  sectionTitle: {
    color: COLORS_THEME.textPrimary,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
  },
  unpaidRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS_THEME.separator,
  },
  unpaidLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  unpaidBuyer: {
    color: COLORS_THEME.textPrimary,
    fontSize: 14,
    fontWeight: "500",
  },
  unpaidSku: { color: COLORS_THEME.textSecondary, fontSize: 12 },
  unpaidRight: { alignItems: "flex-end", gap: 6 },
  unpaidPrice: {
    color: COLORS_THEME.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },
  confirmBtn: {
    backgroundColor: COLORS_THEME.success + "22",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  confirmBtnText: { color: COLORS_THEME.success, fontSize: 12, fontWeight: "600" },
  restockRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS_THEME.separator,
  },
  restockSku: { color: COLORS_THEME.textPrimary, fontSize: 13 },
  restockQty: { color: COLORS_THEME.danger, fontSize: 13, fontWeight: "600" },
});
