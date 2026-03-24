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
  Switch,
} from "react-native";
import {
  COLORS,
  SIZES,
  BANDS,
  PAYMENT_METHODS,
  DEFAULT_TAX_RMB,
  COLORS_THEME,
  SKU_KEY,
} from "../../lib/constants";
import { fetchUsdToCny } from "../../lib/exchangeRate";
import { saveSale, addInventory, getInventory } from "../../lib/storage";
import { ColorChip } from "../../components/ColorChip";
import { ChipGroup } from "../../components/ChipGroup";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Card } from "../../components/Card";
import type { Inventory } from "../../lib/types";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function SellScreen() {
  const [color, setColor] = useState<"黑色" | "沙色">("黑色");
  const [size, setSize] = useState<"Standard" | "Large">("Standard");
  const [band, setBand] = useState<"1" | "2" | "3">("1");
  const [buyer, setBuyer] = useState("");
  const [priceRmb, setPriceRmb] = useState("");
  const [payment, setPayment] = useState<typeof PAYMENT_METHODS[number]>("微信");
  const [paid, setPaid] = useState(false);
  const [needShipping, setNeedShipping] = useState(false);
  const [shippingRmb, setShippingRmb] = useState("");
  const [shippingPayer, setShippingPayer] = useState<"卖家承担" | "买家承担">("卖家承担");
  const [needTax, setNeedTax] = useState(false);
  const [taxRmb, setTaxRmb] = useState(String(DEFAULT_TAX_RMB));
  const [taxPayer, setTaxPayer] = useState<"我包税" | "买家自付">("我包税");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [rate, setRate] = useState<number | null>(null);
  const [inventory, setInventory] = useState<Inventory>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsdToCny().then(setRate).catch(() => {});
    getInventory().then(setInventory);
  }, []);

  const skuKey = SKU_KEY(color, size, band);
  const currentStock = inventory[skuKey] ?? 0;

  const handleSubmit = async () => {
    if (!priceRmb || Number(priceRmb) <= 0) return Alert.alert("请输入有效售价");
    if (!buyer.trim()) return Alert.alert("请输入买家");
    if (!rate) return Alert.alert("汇率未加载，请检查网络");

    setLoading(true);
    try {
      const sale = {
        id: Date.now(),
        color,
        size,
        band,
        buyer: buyer.trim(),
        priceRmb: Number(priceRmb),
        payment,
        paid,
        needShipping,
        shippingRmb: needShipping ? Number(shippingRmb) || 0 : 0,
        shippingPayer: needShipping ? shippingPayer : null,
        needTax,
        taxRmb: needTax ? Number(taxRmb) || 0 : 0,
        taxPayer: needTax ? taxPayer : null,
        date,
        note,
        rate,
      };
      await saveSale(sale);
      const updatedInv = await addInventory(skuKey, -1);
      setInventory(updatedInv);
      Alert.alert(
        "出货成功",
        `${color} ${size} 手环${band} 已卖给 ${buyer.trim()}`,
        [
          {
            text: "继续出货",
            onPress: () => {
              setBuyer("");
              setPriceRmb("");
              setNote("");
              setNeedShipping(false);
              setNeedTax(false);
              setPaid(false);
              setDate(today());
            },
          },
        ]
      );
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
        <Text style={styles.title}>💰 出货</Text>

        {/* SKU */}
        <Card style={styles.card}>
          <Text style={styles.fieldLabel}>颜色</Text>
          <ColorChip options={COLORS} value={color} onChange={(v) => setColor(v as "黑色" | "沙色")} />

          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>眼镜尺寸</Text>
          <ChipGroup options={SIZES} value={size} onChange={(v) => setSize(v as "Standard" | "Large")} />

          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>手环尺寸</Text>
          <ChipGroup options={BANDS} value={band} onChange={(v) => setBand(v as "1" | "2" | "3")} />

          {/* Stock hint */}
          <View style={styles.stockHint}>
            <Text style={styles.stockLabel}>当前库存：</Text>
            <Text
              style={[
                styles.stockValue,
                currentStock <= 0
                  ? { color: COLORS_THEME.warning }
                  : { color: COLORS_THEME.success },
              ]}
            >
              {currentStock} 台
              {currentStock <= 0 ? "  ⚠️ 将产生负库存" : ""}
            </Text>
          </View>
        </Card>

        {/* Sale info */}
        <Card style={styles.card}>
          <Input label="买家" value={buyer} onChangeText={setBuyer} placeholder="买家名称" />
          <Input
            label="售价 (¥)"
            value={priceRmb}
            onChangeText={setPriceRmb}
            keyboardType="decimal-pad"
            placeholder="0"
          />

          {/* Rate readonly */}
          <View style={styles.rateRow}>
            <Text style={styles.fieldLabel}>汇率快照</Text>
            <Text style={styles.rateValue}>
              {rate ? `1 USD = ${rate.toFixed(2)} CNY` : "加载中..."}
            </Text>
          </View>

          <Input label="日期" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <Input label="备注（可选）" value={note} onChangeText={setNote} placeholder="备注" />
        </Card>

        {/* Shipping */}
        <Card style={styles.card}>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>运费</Text>
            <Switch
              value={needShipping}
              onValueChange={setNeedShipping}
              trackColor={{ true: COLORS_THEME.warning }}
              thumbColor="#fff"
            />
          </View>
          {needShipping && (
            <View style={styles.subFields}>
              <Input
                label="运费金额 (¥)"
                value={shippingRmb}
                onChangeText={setShippingRmb}
                keyboardType="decimal-pad"
                placeholder="0"
              />
              <Text style={styles.fieldLabel}>运费承担</Text>
              <ChipGroup
                options={["卖家承担", "买家承担"] as const}
                value={shippingPayer}
                onChange={(v) => setShippingPayer(v as "卖家承担" | "买家承担")}
                accentColor={COLORS_THEME.warning}
              />
            </View>
          )}
        </Card>

        {/* Tax */}
        <Card style={styles.card}>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>税金</Text>
            <Switch
              value={needTax}
              onValueChange={setNeedTax}
              trackColor={{ true: COLORS_THEME.purple }}
              thumbColor="#fff"
            />
          </View>
          {needTax && (
            <View style={styles.subFields}>
              <Input
                label="税金金额 (¥)"
                value={taxRmb}
                onChangeText={setTaxRmb}
                keyboardType="decimal-pad"
                placeholder={String(DEFAULT_TAX_RMB)}
              />
              <Text style={styles.fieldLabel}>税金承担</Text>
              <ChipGroup
                options={["我包税", "买家自付"] as const}
                value={taxPayer}
                onChange={(v) => setTaxPayer(v as "我包税" | "买家自付")}
                accentColor={COLORS_THEME.purple}
              />
            </View>
          )}
        </Card>

        {/* Payment */}
        <Card style={styles.card}>
          <Select
            label="收款方式"
            options={PAYMENT_METHODS}
            value={payment}
            onChange={(v) => setPayment(v as typeof PAYMENT_METHODS[number])}
          />
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>
              收款状态：{paid ? "✅ 已收款" : "⏳ 待收款"}
            </Text>
            <Switch
              value={paid}
              onValueChange={setPaid}
              trackColor={{ true: COLORS_THEME.success }}
              thumbColor="#fff"
            />
          </View>
        </Card>

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.submitBtnText}>{loading ? "保存中..." : "确认出货"}</Text>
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
  stockHint: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    backgroundColor: COLORS_THEME.input,
    borderRadius: 8,
    padding: 10,
  },
  stockLabel: { color: COLORS_THEME.textSecondary, fontSize: 13 },
  stockValue: { fontSize: 13, fontWeight: "600" },
  rateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS_THEME.input,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  rateValue: { color: COLORS_THEME.primary, fontSize: 14, fontWeight: "500" },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleLabel: { color: COLORS_THEME.textPrimary, fontSize: 16 },
  subFields: { marginTop: 12 },
  submitBtn: {
    backgroundColor: COLORS_THEME.success,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: "#fff", fontSize: 17, fontWeight: "600" },
});
