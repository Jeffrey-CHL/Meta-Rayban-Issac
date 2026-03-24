import { Tabs } from "expo-router";
import { COLORS_THEME } from "../../lib/constants";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: "#1c1c1e",
          borderTopColor: "#38383a",
          borderTopWidth: 0.5,
        },
        tabBarActiveTintColor: COLORS_THEME.primary,
        tabBarInactiveTintColor: COLORS_THEME.textTertiary,
        headerStyle: { backgroundColor: "#000000" },
        headerTintColor: COLORS_THEME.textPrimary,
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "看板",
          headerTitle: "📊 看板",
          tabBarLabel: "看板",
          tabBarIcon: ({ color }) => (
            <TabIcon label="📊" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="purchase"
        options={{
          title: "进货",
          headerTitle: "📦 进货",
          tabBarLabel: "进货",
          tabBarIcon: ({ color }) => (
            <TabIcon label="📦" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="sell"
        options={{
          title: "出货",
          headerTitle: "💰 出货",
          tabBarLabel: "出货",
          tabBarIcon: ({ color }) => (
            <TabIcon label="💰" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: "记录",
          headerTitle: "📋 记录",
          tabBarLabel: "记录",
          tabBarIcon: ({ color }) => (
            <TabIcon label="📋" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="stock"
        options={{
          title: "库存",
          headerTitle: "🏪 库存",
          tabBarLabel: "库存",
          tabBarIcon: ({ color }) => (
            <TabIcon label="🏪" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

import { Text, View } from "react-native";
function TabIcon({ label }: { label: string; color: string }) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontSize: 20 }}>{label}</Text>
    </View>
  );
}
