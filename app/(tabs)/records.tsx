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
import { COLORS_MAP, COLORS_THEME } from "../../lib/constants";
import { getSales, updateSale, deleteSale, addInventory } from "../../lib/storage";
import { Badge } from "../../components/Badge";
import type { Sale } from "../../lib/types";

export default function RecordsScreen() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const s = await getSales();
    setSales([...s].reverse());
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

  const handleConfirmPayment = async (sale: Sale) => {
    Alert.alert("确认收款", `确认 ${sale.buyer || "该订单"} 已付款？`, [
      { text: "取消", style: "cancel" },
      {
        text: "确认",
        onPress: async () => {
          await updateSale({ ...sale, paid: true });
          await load();
        },
      },
    ]);
  };

  const handleDelete = async (sale: Sale) => {
    Alert.alert("删除记录", "此操作无法撤销，确认删除？", [
      { text: "取消", style: "cancel" },
      {
        text: "删除",
        style: "destructive",
        onPress: async () => {
          await deleteSale(sale.id);
          // Revert inventory
          const key = `${sale.color}-${sale.size}-${sale.band}`;
          await addInventory(key, 1);
          await load();
        },
      },
    ]);
  };

  if (sales.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={styles.emptyText}>暂无销售记录</Text>
      </View>
    );
  }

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
      <Text style={styles.title}>📋 记录 ({sales.length})</Text>
      {sales.map((s) => (
        <View key={s.id} style={styles.card}>
          <View style={styles.cardTop}>
            {/* Left */}
            <View style={styles.cardLeft}>
              <View
                style={[
                  styles.colorDot,
                  { backgroundColor: COLORS_MAP[s.color] ?? "#888" },
                ]}
              />
              <View style={styles.cardInfo}>
                <Text style={styles.sku}>
                  {s.color} · {s.size} · 手环{s.band}
                </Text>
                <Text style={styles.buyer}>{s.buyer || "未知买家"}</Text>
                <Text style={styles.meta}>{s.date}</Text>
                {s.note ? <Text style={styles.note}>"{s.note}"</Text> : null}
                <Text style={styles.rateTag}>汇率 {s.rate.toFixed(2)}</Text>
              </View>
            </View>
            {/* Right */}
            <View style={styles.cardRight}>
              <Text style={styles.price}>¥{s.priceRmb.toLocaleString("zh-CN")}</Text>
              <Badge
                label={s.paid ? "✅ 已收款" : "⏳ 待收款"}
                color={s.paid ? COLORS_THEME.success : COLORS_THEME.warning}
                bgColor={
                  s.paid
                    ? COLORS_THEME.success + "22"
                    : COLORS_THEME.warning + "22"
                }
                style={{ marginTop: 4 }}
              />
              <Badge
                label={s.payment}
                color={COLORS_THEME.textSecondary}
                bgColor={COLORS_THEME.input}
                style={{ marginTop: 4 }}
              />
            </View>
          </View>

          {/* Shipping / Tax */}
          {(s.needShipping || s.needTax) && (
            <View style={styles.extras}>
              {s.needShipping && (
                <Text style={[styles.extraTag, { color: COLORS_THEME.warning }]}>
                  🚚 ¥{s.shippingRmb} ({s.shippingPayer})
                </Text>
              )}
              {s.needTax && (
                <Text style={[styles.extraTag, { color: COLORS_THEME.purple }]}>
                  🧾 税 ¥{s.taxRmb} ({s.taxPayer})
                </Text>
              )}
            </View>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            {!s.paid && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleConfirmPayment(s)}
                activeOpacity={0.7}
              >
                <Text style={[styles.actionBtnText, { color: COLORS_THEME.success }]}>
                  确认收款
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleDelete(s)}
              activeOpacity={0.7}
            >
              <Text style={[styles.actionBtnText, { color: COLORS_THEME.danger }]}>
                删除
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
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
  empty: {
    flex: 1,
    backgroundColor: COLORS_THEME.bg,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: COLORS_THEME.textSecondary, fontSize: 16 },
  card: {
    backgroundColor: COLORS_THEME.card,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardLeft: { flexDirection: "row", gap: 10, flex: 1 },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  cardInfo: { flex: 1 },
  sku: { color: COLORS_THEME.textPrimary, fontSize: 14, fontWeight: "600" },
  buyer: { color: COLORS_THEME.textSecondary, fontSize: 13, marginTop: 2 },
  meta: { color: COLORS_THEME.textTertiary, fontSize: 12, marginTop: 2 },
  note: { color: COLORS_THEME.textTertiary, fontSize: 12, fontStyle: "italic", marginTop: 2 },
  rateTag: { color: COLORS_THEME.textTertiary, fontSize: 11, marginTop: 4 },
  cardRight: { alignItems: "flex-end", gap: 2 },
  price: {
    color: COLORS_THEME.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  extras: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS_THEME.separator,
  },
  extraTag: { fontSize: 13, fontWeight: "500" },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS_THEME.separator,
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS_THEME.input,
  },
  actionBtnText: { fontSize: 13, fontWeight: "600" },
});
